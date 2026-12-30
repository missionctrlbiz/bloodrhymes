using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;

namespace BloodRhymes {
    internal static class Recovery {
        const string Sample = "Ọmọ ẹ́ • français\r\nالعربية 2027 • 日本語 🎤";
        [STAThread]
        static int Main(string[] args) {
            if (args.Length != 2 || String.IsNullOrWhiteSpace(args[1])) return 2;
            using (var studio = new Studio(true, args[1])) {
                var box = FindEditor(studio);
                if (box == null) return 3;
                box.CreateControl();
                if (args[0] == "write") {
                    box.Text = "draft";
                    box.SelectAll();
                    box.SelectedText = Sample;
                    if (box.Text != Sample || File.ReadAllText(args[1]) != Sample) return 4;
                    box.AppendText("uncommitted");
                    return 5;
                }
                if (box.Text != Sample || !File.Exists(args[1] + ".tmp")) return 6;
                box.AppendText("!");
                if (File.ReadAllText(args[1]) != Sample + "!") return 7;
                Console.WriteLine("PASS multilingual edit, interrupted save, recovery and next save");
                return 0;
            }
        }
        static TextBox FindEditor(Control root) {
            if (root is TextBox && root.AccessibleName == "Lyric draft") return (TextBox)root;
            foreach (Control child in root.Controls) {
                var found = FindEditor(child);
                if (found != null) return found;
            }
            return null;
        }
        public static void Interrupt(string pending) {
            if (File.ReadAllText(pending) == Sample + "uncommitted")
                Process.GetCurrentProcess().Kill();
        }
    }
}
