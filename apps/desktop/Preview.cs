using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Text.RegularExpressions;
using System.Windows.Forms;

namespace BloodRhymes
{
    internal static class Program
    {
        [STAThread]
        private static int Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            if (args.Length == 2 && args[0] == "--screenshot")
            {
                using (var preview = new Studio(false))
                using (var bitmap = new Bitmap(preview.ClientSize.Width, preview.ClientSize.Height))
                {
                    preview.Show();
                    preview.Refresh();
                    preview.Controls[0].DrawToBitmap(bitmap, new Rectangle(Point.Empty, bitmap.Size));
                    string destination = Path.GetFullPath(args[1]);
                    Directory.CreateDirectory(Path.GetDirectoryName(destination));
                    bitmap.Save(destination, ImageFormat.Png);
                }
                return 0;
            }

            Application.Run(new Studio(true));
            return 0;
        }
    }

    internal sealed class Studio : Form
    {
        private static readonly Color Canvas = Color.FromArgb(18, 21, 24);
        private static readonly Color PanelColor = Color.FromArgb(28, 34, 39);
        private static readonly Color TextColor = Color.FromArgb(242, 244, 243);
        private static readonly Color Muted = Color.FromArgb(173, 184, 188);
        private static readonly Color Border = Color.FromArgb(61, 72, 78);
        private static readonly Color Accent = Color.FromArgb(131, 219, 181);
        private static readonly Regex Word = new Regex(@"[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*");

        private readonly TextBox lyrics = new TextBox();
        private readonly Label details = new Label();
        private readonly Label status = new Label();
        private readonly Button export = new Button();
        private readonly bool screenshot;
        private readonly string draftPath = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BloodRhymes", "draft.txt");

        public Studio(bool useSavedDraft) : this(useSavedDraft, null) {}

        internal Studio(bool useSavedDraft, string isolatedDraft)
        {
            if (isolatedDraft != null) draftPath = isolatedDraft;
            screenshot = !useSavedDraft;
            Text = "BloodRhymes";
            ClientSize = new Size(1080, 680);
            MinimumSize = new Size(560, 400);
            StartPosition = FormStartPosition.CenterScreen;
            if (screenshot)
            {
                StartPosition = FormStartPosition.Manual;
                Location = new Point(-12000, -12000);
                ShowInTaskbar = false;
            }
            BackColor = Canvas;
            ForeColor = TextColor;
            Font = new Font("Segoe UI", 11);

            var layout = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 2, RowCount = 3, Padding = new Padding(32, 20, 32, 24) };
            layout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
            layout.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 180));
            layout.RowStyles.Add(new RowStyle(SizeType.Absolute, 60));
            layout.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            layout.RowStyles.Add(new RowStyle(SizeType.Absolute, 36));
            Controls.Add(layout);

            var heading = new Label { Text = "BloodRhymes", Font = new Font("Georgia", 24), Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleLeft };
            export.Text = "Export text";
            export.FlatStyle = FlatStyle.Flat;
            export.FlatAppearance.BorderColor = Border;
            export.BackColor = PanelColor;
            export.Anchor = AnchorStyles.Right;
            export.Size = new Size(124, 44);
            export.TabIndex = 1;
            export.Click += ExportDraft;
            layout.Controls.Add(heading, 0, 0);
            layout.Controls.Add(export, 1, 0);

            var editor = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 2, Margin = new Padding(0, 20, 24, 8) };
            editor.RowStyles.Add(new RowStyle(SizeType.Absolute, 40));
            editor.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
            editor.Controls.Add(new Label { Text = "Lyric draft", ForeColor = Accent, Dock = DockStyle.Fill }, 0, 0);
            lyrics.Multiline = true;
            lyrics.AcceptsReturn = true;
            lyrics.ScrollBars = ScrollBars.Vertical;
            lyrics.Font = new Font("Georgia", 16);
            lyrics.BackColor = PanelColor;
            lyrics.ForeColor = TextColor;
            lyrics.Dock = DockStyle.Fill;
            lyrics.Margin = Padding.Empty;
            lyrics.AccessibleName = "Lyric draft";
            editor.Controls.Add(lyrics, 0, 1);
            layout.Controls.Add(editor, 0, 1);

            details.Dock = DockStyle.Fill;
            details.Margin = new Padding(0, 20, 0, 0);
            details.ForeColor = Muted;
            layout.Controls.Add(details, 1, 1);
            status.Dock = DockStyle.Fill;
            status.ForeColor = Muted;
            status.Text = "Your draft is saved on this device as you type.";
            status.TextAlign = ContentAlignment.MiddleLeft;
            layout.Controls.Add(status, 0, 2);
            layout.SetColumnSpan(status, 2);

            if (useSavedDraft)
            {
                try { if (File.Exists(draftPath)) lyrics.Text = File.ReadAllText(draftPath); }
                catch (IOException) { status.Text = "Could not reopen your draft."; }
                catch (UnauthorizedAccessException) { status.Text = "Could not reopen your draft."; }
                lyrics.TextChanged += SaveDraft;
            }
            UpdateDetails();
            ActiveControl = lyrics;
        }

        protected override bool ShowWithoutActivation { get { return screenshot; } }

        private void UpdateDetails()
        {
            int lines = Array.FindAll(lyrics.Lines, line => !String.IsNullOrWhiteSpace(line)).Length;
            int words = Word.Matches(lyrics.Text).Count;
            details.Text = String.Format("Draft details\n\nLines  {0}\nWords  {1}", lines, words);
            export.Enabled = !String.IsNullOrWhiteSpace(lyrics.Text);
        }

        private void SaveDraft(object sender, EventArgs args)
        {
            UpdateDetails();
            try
            {
                Directory.CreateDirectory(Path.GetDirectoryName(draftPath));
                string pendingPath = draftPath + ".tmp";
                File.WriteAllText(pendingPath, lyrics.Text);
                if (File.Exists(draftPath)) File.Replace(pendingPath, draftPath, null);
                else File.Move(pendingPath, draftPath);
                status.Text = "Saved on this device.";
            }
            catch (IOException) { status.Text = "Could not save your draft. Export your text to keep a copy."; }
            catch (UnauthorizedAccessException) { status.Text = "Could not save your draft. Export your text to keep a copy."; }
        }

        private void ExportDraft(object sender, EventArgs args)
        {
            using (var dialog = new SaveFileDialog { Filter = "Text files (*.txt)|*.txt", FileName = "bloodrhymes-draft.txt" })
            {
                if (dialog.ShowDialog(this) != DialogResult.OK) return;
                try
                {
                    File.WriteAllText(dialog.FileName, lyrics.Text);
                    status.Text = "Draft exported.";
                }
                catch (IOException) { status.Text = "Could not export to that location."; }
                catch (UnauthorizedAccessException) { status.Text = "Could not export to that location."; }
            }
        }
    }
}
