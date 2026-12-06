using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace FazzWallpaperApp
{
    public class AppConfig
    {
        public string CurrentUrl { get; set; }
        public List<string> SavedUrls { get; set; }
        public bool BehindIcons { get; set; }
        public bool AutoPauseFullscreen { get; set; }
        public bool ManualPause { get; set; }

        public AppConfig()
        {
            CurrentUrl = "https://fazilbasri11.github.io/wallpaper-fazz/";
            SavedUrls = new List<string>();
            BehindIcons = false;
            AutoPauseFullscreen = true;
            ManualPause = false;
        }
    }

    internal static class NativeMethods
    {
        public const int WM_WINDOWPOSCHANGING = 0x0046;
        public const int WM_DISPLAYCHANGE = 0x007E;
        public const int WS_EX_TOOLWINDOW = 0x00000080;
        public const int WS_EX_APPWINDOW = 0x00040000;
        public const uint SWP_NOMOVE = 0x0002;
        public const uint SWP_NOSIZE = 0x0001;
        public const uint SWP_NOACTIVATE = 0x0010;
        public const uint SWP_SHOWWINDOW = 0x0040;
        public const uint SMTO_NORMAL = 0x0000;

        public static readonly IntPtr HWND_BOTTOM = new IntPtr(1);

        [StructLayout(LayoutKind.Sequential)]
        public struct WINDOWPOS
        {
            public IntPtr hwnd;
            public IntPtr hwndInsertAfter;
            public int x;
            public int y;
            public int cx;
            public int cy;
            public uint flags;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT
        {
            public int Left;
            public int Top;
            public int Right;
            public int Bottom;
        }

        public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [DllImport("user32.dll")]
        public static extern bool SetProcessDPIAware();

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr FindWindowEx(IntPtr parentHandle, IntPtr childAfter, string className, string windowTitle);

        [DllImport("user32.dll")]
        public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out IntPtr lpdwResult);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

        [DllImport("user32.dll")]
        public static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll")]
        public static extern bool IsWindowVisible(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsIconic(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsZoomed(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

        [DllImport("user32.dll", CharSet = CharSet.Auto)]
        public static extern int GetClassName(IntPtr hWnd, System.Text.StringBuilder lpClassName, int nMaxCount);

        [DllImport("user32.dll")]
        public static extern bool InvalidateRect(IntPtr hWnd, IntPtr lpRect, bool bErase);

        [DllImport("user32.dll")]
        public static extern bool DestroyIcon(IntPtr handle);

        [DllImport("psapi.dll")]
        public static extern bool EmptyWorkingSet(IntPtr hwProc);

        [ComImport]
        [Guid("56FDF344-FD6D-11d0-958A-006097C9A090")]
        [ClassInterface(ClassInterfaceType.None)]
        public class TaskbarList { }

        [ComImport]
        [Guid("602D4995-B13A-429b-A66E-1935E44F4317")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        public interface ITaskbarList2
        {
            void HrInit();
            void AddTab(IntPtr hwnd);
            void DeleteTab(IntPtr hwnd);
            void ActivateTab(IntPtr hwnd);
            void SetActiveAlt(IntPtr hwnd);
            void MarkFullscreenWindow(IntPtr hwnd, [MarshalAs(UnmanagedType.Bool)] bool fFullscreen);
        }

        public static void UnmarkFullscreen(IntPtr hwnd)
        {
            try
            {
                ITaskbarList2 tbl = (ITaskbarList2)new TaskbarList();
                tbl.HrInit();
                tbl.MarkFullscreenWindow(hwnd, false);
            }
            catch { }
        }
    }

    public class ThemeUrlDialog : Form
    {
        private ComboBox urlCombo;
        private Button browseBtn;
        private Button saveBtn;
        private Button cancelBtn;

        public string SelectedUrl { get; private set; }

        public ThemeUrlDialog(AppConfig config, string localDefaultUri)
        {
            Text = "Fazz Wallpaper - Ganti URL / Tema";
            Size = new Size(540, 235);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            TopMost = true;
            BackColor = Color.FromArgb(30, 24, 20);
            ForeColor = Color.FromArgb(242, 232, 214);
            Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            Label titleLbl = new Label();
            titleLbl.Text = "Masukkan URL Web Tema (GitHub Pages / lainnya) atau pilih file HTML lokal:";
            titleLbl.AutoSize = false;
            titleLbl.Location = new Point(16, 16);
            titleLbl.Size = new Size(492, 22);

            urlCombo = new ComboBox();
            urlCombo.Location = new Point(16, 44);
            urlCombo.Size = new Size(492, 28);
            urlCombo.BackColor = Color.FromArgb(42, 34, 28);
            urlCombo.ForeColor = Color.FromArgb(242, 232, 214);
            urlCombo.DropDownStyle = ComboBoxStyle.DropDown;

            List<string> presets = new List<string>();
            presets.Add("https://fazilbasri11.github.io/wallpaper-fazz/");
            if (!string.IsNullOrEmpty(localDefaultUri) && !presets.Contains(localDefaultUri))
            {
                presets.Add(localDefaultUri);
            }
            if (config.SavedUrls != null)
            {
                foreach (string u in config.SavedUrls)
                {
                    if (!string.IsNullOrWhiteSpace(u) && !presets.Contains(u))
                    {
                        presets.Add(u);
                    }
                }
            }
            foreach (string p in presets)
            {
                urlCombo.Items.Add(p);
            }
            urlCombo.Text = config.CurrentUrl;

            Label hintLbl = new Label();
            hintLbl.Text = "Tips: Semua URL yang pernah dipakai otomatis tersimpan di daftar dropdown atas.";
            hintLbl.ForeColor = Color.FromArgb(185, 170, 150);
            hintLbl.AutoSize = false;
            hintLbl.Location = new Point(16, 80);
            hintLbl.Size = new Size(492, 36);

            browseBtn = new Button();
            browseBtn.Text = "Pilih File HTML...";
            browseBtn.Location = new Point(16, 134);
            browseBtn.Size = new Size(140, 34);
            browseBtn.FlatStyle = FlatStyle.Flat;
            browseBtn.BackColor = Color.FromArgb(48, 39, 33);
            browseBtn.Click += OnBrowseClick;

            saveBtn = new Button();
            saveBtn.Text = "Simpan && Terapkan";
            saveBtn.Location = new Point(242, 134);
            saveBtn.Size = new Size(150, 34);
            saveBtn.FlatStyle = FlatStyle.Flat;
            saveBtn.BackColor = Color.FromArgb(224, 138, 60);
            saveBtn.ForeColor = Color.FromArgb(26, 18, 11);
            saveBtn.Font = new Font("Segoe UI", 9.5f, FontStyle.Bold);
            saveBtn.Click += OnSaveClick;

            cancelBtn = new Button();
            cancelBtn.Text = "Batal";
            cancelBtn.Location = new Point(402, 134);
            cancelBtn.Size = new Size(106, 34);
            cancelBtn.FlatStyle = FlatStyle.Flat;
            cancelBtn.BackColor = Color.FromArgb(48, 39, 33);
            cancelBtn.DialogResult = DialogResult.Cancel;

            AcceptButton = saveBtn;
            CancelButton = cancelBtn;

            Controls.Add(titleLbl);
            Controls.Add(urlCombo);
            Controls.Add(hintLbl);
            Controls.Add(browseBtn);
            Controls.Add(saveBtn);
            Controls.Add(cancelBtn);
        }

        private void OnBrowseClick(object sender, EventArgs e)
        {
            using (OpenFileDialog ofd = new OpenFileDialog())
            {
                ofd.Title = "Pilih File HTML Wallpaper";
                ofd.Filter = "HTML Files (*.html;*.htm)|*.html;*.htm|All Files (*.*)|*.*";
                if (ofd.ShowDialog(this) == DialogResult.OK)
                {
                    urlCombo.Text = new Uri(ofd.FileName).AbsoluteUri;
                }
            }
        }

        private void OnSaveClick(object sender, EventArgs e)
        {
            string raw = (urlCombo.Text ?? "").Trim();
            if (string.IsNullOrEmpty(raw))
            {
                MessageBox.Show(this, "URL tidak boleh kosong.", "Fazz Wallpaper", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            if (File.Exists(raw))
            {
                raw = new Uri(Path.GetFullPath(raw)).AbsoluteUri;
            }
            else if (!raw.StartsWith("http://", StringComparison.OrdinalIgnoreCase) &&
                     !raw.StartsWith("https://", StringComparison.OrdinalIgnoreCase) &&
                     !raw.StartsWith("file://", StringComparison.OrdinalIgnoreCase))
            {
                raw = "https://" + raw;
            }

            Uri parsed;
            if (!Uri.TryCreate(raw, UriKind.Absolute, out parsed))
            {
                MessageBox.Show(this, "Format URL tidak valid.", "Fazz Wallpaper", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }

            SelectedUrl = parsed.AbsoluteUri;
            DialogResult = DialogResult.OK;
            Close();
        }
    }

    public class WallpaperHostForm : Form
    {
        private const string RUN_REG_KEY = @"Software\Microsoft\Windows\CurrentVersion\Run";
        private const string RUN_APP_NAME = "FazzWallpaper";

        private readonly string baseDir;
        private readonly string configPath;
        private readonly string userDataDir;
        private readonly string localIndexUri;

        private AppConfig config;
        private WebView2 webView;
        private NotifyIcon trayIcon;
        private Icon generatedIcon;
        private ToolStripMenuItem menuPause;
        private ToolStripMenuItem menuInteractive;
        private ToolStripMenuItem menuBehindIcons;
        private ToolStripMenuItem menuAutoPause;
        private ToolStripMenuItem menuStartup;
        private System.Windows.Forms.Timer monitorTimer;
        private bool webReady;
        private bool lastEffectivePause;
        private bool usingOfflineFallback;
        private int idleTicks;

        public WallpaperHostForm()
        {
            baseDir = AppDomain.CurrentDomain.BaseDirectory;
            configPath = Path.Combine(baseDir, "config.json");
            userDataDir = Path.Combine(baseDir, "WebView2Data");

            string candidateLocal = Path.GetFullPath(Path.Combine(baseDir, "..", "index.html"));
            localIndexUri = File.Exists(candidateLocal) ? new Uri(candidateLocal).AbsoluteUri : "";

            config = LoadConfig();

            Text = "FazzWallpaperHost";
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            ShowInTaskbar = false;
            BackColor = Color.FromArgb(29, 23, 20);
            Bounds = GetInteractiveBounds();

            BuildTrayMenu();

            webView = new WebView2();
            webView.Dock = DockStyle.Fill;
            webView.DefaultBackgroundColor = Color.FromArgb(29, 23, 20);
            Controls.Add(webView);

            monitorTimer = new System.Windows.Forms.Timer();
            monitorTimer.Interval = 2000;
            monitorTimer.Tick += OnMonitorTick;

            Load += OnFormLoad;
            FormClosing += OnFormClosing;
            SystemEvents.DisplaySettingsChanged += OnDisplayChanged;
            SystemEvents.UserPreferenceChanged += OnUserPreferenceChanged;
        }

        private void OnDisplayChanged(object sender, EventArgs e)
        {
            if (IsHandleCreated) BeginInvoke((MethodInvoker)ApplyDesktopPlacement);
        }

        private void OnUserPreferenceChanged(object sender, UserPreferenceChangedEventArgs e)
        {
            if (IsHandleCreated) BeginInvoke((MethodInvoker)ApplyDesktopPlacement);
        }

        private Rectangle GetInteractiveBounds()
        {
            Rectangle full = Screen.PrimaryScreen.Bounds;
            Rectangle work = Screen.PrimaryScreen.WorkingArea;
            // Never match exact full-screen monitor bounds so Windows Explorer never hides the taskbar
            if (work.Width == full.Width && work.Height == full.Height)
            {
                return new Rectangle(work.Left, work.Top, work.Width, work.Height - 1);
            }
            return work;
        }

        // Hide from Alt+Tab and Taskbar
        protected override CreateParams CreateParams
        {
            get
            {
                CreateParams cp = base.CreateParams;
                cp.ExStyle |= NativeMethods.WS_EX_TOOLWINDOW;
                cp.ExStyle &= ~NativeMethods.WS_EX_APPWINDOW;
                return cp;
            }
        }

        // Keep window pinned at bottom of Z-order in Interactive mode and prevent fullscreen taskbar hiding
        protected override void WndProc(ref Message m)
        {
            if (m.Msg == NativeMethods.WM_WINDOWPOSCHANGING && (config == null || !config.BehindIcons))
            {
                NativeMethods.WINDOWPOS wp = (NativeMethods.WINDOWPOS)Marshal.PtrToStructure(m.LParam, typeof(NativeMethods.WINDOWPOS));
                wp.hwndInsertAfter = NativeMethods.HWND_BOTTOM;
                Marshal.StructureToPtr(wp, m.LParam, false);
            }
            else if (m.Msg == 0x0006 && m.WParam != IntPtr.Zero && (config == null || !config.BehindIcons))
            {
                NativeMethods.UnmarkFullscreen(Handle);
            }
            else if (m.Msg == NativeMethods.WM_DISPLAYCHANGE)
            {
                ApplyDesktopPlacement();
            }
            base.WndProc(ref m);
        }

        private AppConfig LoadConfig()
        {
            try
            {
                if (File.Exists(configPath))
                {
                    JavaScriptSerializer ser = new JavaScriptSerializer();
                    AppConfig loaded = ser.Deserialize<AppConfig>(File.ReadAllText(configPath));
                    if (loaded != null && !string.IsNullOrWhiteSpace(loaded.CurrentUrl))
                    {
                        if (loaded.SavedUrls == null) loaded.SavedUrls = new List<string>();
                        return loaded;
                    }
                }
            }
            catch { }

            AppConfig def = new AppConfig();
            def.SavedUrls.Add(def.CurrentUrl);
            if (!string.IsNullOrEmpty(localIndexUri)) def.SavedUrls.Add(localIndexUri);
            return def;
        }

        private void SaveConfig()
        {
            try
            {
                if (!config.SavedUrls.Contains(config.CurrentUrl))
                {
                    config.SavedUrls.Insert(0, config.CurrentUrl);
                }
                JavaScriptSerializer ser = new JavaScriptSerializer();
                File.WriteAllText(configPath, ser.Serialize(config));
            }
            catch { }
        }

        private Icon CreatePixelTrayIcon()
        {
            using (Bitmap bmp = new Bitmap(16, 16))
            using (Graphics g = Graphics.FromImage(bmp))
            {
                g.SmoothingMode = SmoothingMode.None;
                g.Clear(Color.FromArgb(29, 23, 20));
                using (Pen border = new Pen(Color.FromArgb(140, 92, 52), 2f))
                {
                    g.DrawRectangle(border, 1, 1, 14, 14);
                }
                using (Brush water = new SolidBrush(Color.FromArgb(24, 92, 112)))
                {
                    g.FillRectangle(water, 3, 4, 10, 8);
                }
                using (Brush fish = new SolidBrush(Color.FromArgb(224, 138, 60)))
                {
                    g.FillRectangle(fish, 5, 7, 5, 3);
                    g.FillRectangle(fish, 11, 6, 2, 5);
                }
                IntPtr hIcon = bmp.GetHicon();
                Icon clone = (Icon)Icon.FromHandle(hIcon).Clone();
                NativeMethods.DestroyIcon(hIcon);
                return clone;
            }
        }

        private void BuildTrayMenu()
        {
            generatedIcon = CreatePixelTrayIcon();
            ContextMenuStrip menu = new ContextMenuStrip();

            ToolStripMenuItem itemUrl = new ToolStripMenuItem("Ganti URL / Tema...");
            itemUrl.Font = new Font(menu.Font, FontStyle.Bold);
            itemUrl.Click += delegate { OpenThemeDialog(); };

            ToolStripMenuItem itemReload = new ToolStripMenuItem("Reload Tema Sekarang");
            itemReload.Click += delegate { HardReloadTheme(); };

            menuPause = new ToolStripMenuItem("Jeda Animasi");
            menuPause.Checked = config.ManualPause;
            menuPause.Click += delegate
            {
                config.ManualPause = !config.ManualPause;
                menuPause.Checked = config.ManualPause;
                SaveConfig();
                UpdatePauseState(true);
            };

            menuInteractive = new ToolStripMenuItem("Mode Interaktif (Bisa Klik & Ketik)");
            menuInteractive.Checked = !config.BehindIcons;
            menuInteractive.Click += delegate { SetPlacementMode(false); };

            menuBehindIcons = new ToolStripMenuItem("Mode Belakang Ikon Desktop (Lihat Saja)");
            menuBehindIcons.Checked = config.BehindIcons;
            menuBehindIcons.Click += delegate { SetPlacementMode(true); };

            menuAutoPause = new ToolStripMenuItem("Hemat CPU Saat Layar Tertutup Aplikasi");
            menuAutoPause.Checked = config.AutoPauseFullscreen;
            menuAutoPause.Click += delegate
            {
                config.AutoPauseFullscreen = !config.AutoPauseFullscreen;
                menuAutoPause.Checked = config.AutoPauseFullscreen;
                SaveConfig();
                UpdatePauseState(true);
            };

            menuStartup = new ToolStripMenuItem("Jalankan Otomatis Saat Windows Menyala");
            menuStartup.Checked = IsStartupEnabled();
            menuStartup.Click += delegate { ToggleStartup(); };

            ToolStripMenuItem itemTrim = new ToolStripMenuItem("Bersihkan RAM (Trim Memory)");
            itemTrim.Click += delegate { TrimWorkingSets(); };

            ToolStripMenuItem itemExit = new ToolStripMenuItem("Keluar");
            itemExit.Click += delegate { Application.Exit(); };

            menu.Items.Add(itemUrl);
            menu.Items.Add(itemReload);
            menu.Items.Add(menuPause);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(menuInteractive);
            menu.Items.Add(menuBehindIcons);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(menuAutoPause);
            menu.Items.Add(menuStartup);
            menu.Items.Add(itemTrim);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(itemExit);

            trayIcon = new NotifyIcon();
            trayIcon.Icon = generatedIcon;
            trayIcon.Text = "Fazz Wallpaper (Klik kanan untuk menu)";
            trayIcon.ContextMenuStrip = menu;
            trayIcon.Visible = true;
            trayIcon.DoubleClick += delegate { OpenThemeDialog(); };
        }

        private async void OnFormLoad(object sender, EventArgs e)
        {
            ApplyDesktopPlacement();

            try
            {
                // Memory-saving flags for Edge WebView2
                string args = "--renderer-process-limit=1 --disable-features=Translate,msWebOOUI,msPdfOOUI,AutofillServerCommunication --disable-background-networking";
                CoreWebView2EnvironmentOptions opts = new CoreWebView2EnvironmentOptions(args);
                CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, userDataDir, opts);
                await webView.EnsureCoreWebView2Async(env);

                CoreWebView2Settings s = webView.CoreWebView2.Settings;
                s.AreDefaultContextMenusEnabled = false;
                s.AreDevToolsEnabled = false;
                s.IsStatusBarEnabled = false;
                s.IsZoomControlEnabled = false;

                // Universal animation pause hook so ANY theme URL pauses cleanly at 0% CPU when occluded
                string hookJs = @"
(function(){
  if (window.__fazzHookInstalled) return;
  window.__fazzHookInstalled = true;
  window.__fazzPaused = false;
  var origRaf = window.requestAnimationFrame.bind(window);
  var queue = [];
  window.requestAnimationFrame = function(cb) {
    if (window.__fazzPaused) {
      if (queue.length < 30) queue.push(cb);
      return 0;
    }
    return origRaf(cb);
  };
  window.__fazzSetPaused = function(p) {
    var next = !!p;
    if (window.__fazzPaused === next) return;
    window.__fazzPaused = next;
    if (!next) {
      var copy = queue.splice(0, queue.length);
      for (var i = 0; i < copy.length; i++) origRaf(copy[i]);
    }
  };
})();";
                await webView.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(hookJs);

                webView.CoreWebView2.NavigationCompleted += delegate(object navSender, CoreWebView2NavigationCompletedEventArgs navArgs)
                {
                    if (!navArgs.IsSuccess && config.CurrentUrl.StartsWith("http", StringComparison.OrdinalIgnoreCase))
                    {
                        // If no SW/HTTP cache existed yet offline, show local index.html immediately and retry online URL later
                        if (!usingOfflineFallback && !string.IsNullOrEmpty(localIndexUri))
                        {
                            usingOfflineFallback = true;
                            webView.CoreWebView2.Navigate(localIndexUri);
                        }
                        System.Threading.Tasks.Task.Delay(15000).ContinueWith(delegate
                        {
                            try
                            {
                                if (System.Net.NetworkInformation.NetworkInterface.GetIsNetworkAvailable())
                                {
                                    BeginInvoke((MethodInvoker)delegate
                                    {
                                        if (webView != null && webView.CoreWebView2 != null)
                                        {
                                            usingOfflineFallback = false;
                                            webView.CoreWebView2.Navigate(config.CurrentUrl);
                                        }
                                    });
                                }
                            }
                            catch { }
                        });
                        return;
                    }
                    webReady = true;
                    UpdatePauseState(true);
                    System.Threading.Tasks.Task.Delay(3500).ContinueWith(delegate { TrimWorkingSets(); });
                };

                webView.CoreWebView2.Navigate(config.CurrentUrl);
                monitorTimer.Start();
            }
            catch (Exception ex)
            {
                MessageBox.Show("Gagal memuat WebView2: " + ex.Message, "Fazz Wallpaper", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void SetPlacementMode(bool behindIcons)
        {
            config.BehindIcons = behindIcons;
            menuInteractive.Checked = !behindIcons;
            menuBehindIcons.Checked = behindIcons;
            SaveConfig();
            ApplyDesktopPlacement();
        }

        private void ApplyDesktopPlacement()
        {
            Rectangle screen = Screen.PrimaryScreen.Bounds;
            if (!config.BehindIcons)
            {
                Rectangle area = GetInteractiveBounds();
                NativeMethods.SetParent(Handle, IntPtr.Zero);
                Bounds = area;
                NativeMethods.UnmarkFullscreen(Handle);
                NativeMethods.SetWindowPos(
                    Handle,
                    NativeMethods.HWND_BOTTOM,
                    area.Left,
                    area.Top,
                    area.Width,
                    area.Height,
                    NativeMethods.SWP_NOACTIVATE | NativeMethods.SWP_SHOWWINDOW
                );
                RefreshDesktopWallpaper();
                return;
            }

            // Attach behind desktop shortcut icons (supports both Win10/11 WorkerW and Win11 24H2+ Progman child hierarchy)
            IntPtr progman = NativeMethods.FindWindow("Progman", null);
            IntPtr result;
            NativeMethods.SendMessageTimeout(progman, 0x052C, new IntPtr(0xD), new IntPtr(0x1), NativeMethods.SMTO_NORMAL, 1000, out result);

            IntPtr defView = NativeMethods.FindWindowEx(progman, IntPtr.Zero, "SHELLDLL_DefView", null);
            if (defView != IntPtr.Zero)
            {
                // Windows 11 24H2+ hierarchy: SHELLDLL_DefView stays inside Progman
                NativeMethods.SetParent(Handle, progman);
                NativeMethods.SetWindowPos(Handle, defView, 0, 0, screen.Width, screen.Height, NativeMethods.SWP_NOACTIVATE | NativeMethods.SWP_SHOWWINDOW);
                return;
            }

            IntPtr targetWorker = IntPtr.Zero;
            NativeMethods.EnumWindows(delegate(IntPtr topHandle, IntPtr lParam)
            {
                IntPtr shellView = NativeMethods.FindWindowEx(topHandle, IntPtr.Zero, "SHELLDLL_DefView", null);
                if (shellView != IntPtr.Zero)
                {
                    targetWorker = NativeMethods.FindWindowEx(IntPtr.Zero, topHandle, "WorkerW", null);
                    return false;
                }
                return true;
            }, IntPtr.Zero);

            if (targetWorker != IntPtr.Zero)
            {
                NativeMethods.SetParent(Handle, targetWorker);
                NativeMethods.SetWindowPos(Handle, IntPtr.Zero, 0, 0, screen.Width, screen.Height, NativeMethods.SWP_NOACTIVATE | NativeMethods.SWP_SHOWWINDOW);
            }
        }

        private void RefreshDesktopWallpaper()
        {
            IntPtr progman = NativeMethods.FindWindow("Progman", null);
            if (progman != IntPtr.Zero) NativeMethods.InvalidateRect(progman, IntPtr.Zero, true);
        }

        private bool IsDesktopCoveredByMaximizedApp()
        {
            IntPtr fg = NativeMethods.GetForegroundWindow();
            if (fg == IntPtr.Zero || fg == Handle) return false;
            if (!NativeMethods.IsWindowVisible(fg) || NativeMethods.IsIconic(fg)) return false;

            System.Text.StringBuilder sb = new System.Text.StringBuilder(64);
            NativeMethods.GetClassName(fg, sb, sb.Capacity);
            string cls = sb.ToString();
            if (cls == "Progman" || cls == "WorkerW" || cls == "Shell_TrayWnd" || cls == "Shell_SecondaryTrayWnd")
            {
                return false;
            }

            if (NativeMethods.IsZoomed(fg)) return true;

            NativeMethods.RECT r;
            if (NativeMethods.GetWindowRect(fg, out r))
            {
                Rectangle scr = Screen.PrimaryScreen.Bounds;
                int w = r.Right - r.Left;
                int h = r.Bottom - r.Top;
                if (w >= scr.Width - 16 && h >= scr.Height - 56) return true;
            }
            return false;
        }

        private void OnMonitorTick(object sender, EventArgs e)
        {
            UpdatePauseState(false);
            idleTicks++;
            if (idleTicks >= 90)
            {
                idleTicks = 0;
                TrimWorkingSets();
            }
        }

        private void UpdatePauseState(bool force)
        {
            if (!webReady || webView == null || webView.CoreWebView2 == null) return;
            bool covered = config.AutoPauseFullscreen && IsDesktopCoveredByMaximizedApp();
            bool shouldPause = config.ManualPause || covered;

            if (!force && shouldPause == lastEffectivePause) return;
            lastEffectivePause = shouldPause;

            string script = string.Format("if(window.__fazzSetPaused) window.__fazzSetPaused({0});", shouldPause ? "true" : "false");
            webView.CoreWebView2.ExecuteScriptAsync(script);
        }

        private void OpenThemeDialog()
        {
            using (ThemeUrlDialog dlg = new ThemeUrlDialog(config, localIndexUri))
            {
                if (dlg.ShowDialog() == DialogResult.OK && !string.IsNullOrEmpty(dlg.SelectedUrl))
                {
                    config.CurrentUrl = dlg.SelectedUrl;
                    SaveConfig();
                    if (webReady && webView.CoreWebView2 != null)
                    {
                        webView.CoreWebView2.Navigate(config.CurrentUrl);
                    }
                }
            }
        }

        private async void HardReloadTheme()
        {
            if (!webReady || webView.CoreWebView2 == null) return;
            try
            {
                await webView.CoreWebView2.CallDevToolsProtocolMethodAsync("Page.reload", "{\"ignoreCache\":true}");
            }
            catch
            {
                webView.CoreWebView2.Reload();
            }
        }

        private bool IsStartupEnabled()
        {
            try
            {
                using (RegistryKey rk = Registry.CurrentUser.OpenSubKey(RUN_REG_KEY, false))
                {
                    return rk != null && rk.GetValue(RUN_APP_NAME) != null;
                }
            }
            catch { return false; }
        }

        private void ToggleStartup()
        {
            try
            {
                using (RegistryKey rk = Registry.CurrentUser.OpenSubKey(RUN_REG_KEY, true))
                {
                    if (rk == null) return;
                    if (IsStartupEnabled())
                    {
                        rk.DeleteValue(RUN_APP_NAME, false);
                        menuStartup.Checked = false;
                    }
                    else
                    {
                        rk.SetValue(RUN_APP_NAME, "\"" + Application.ExecutablePath + "\"");
                        menuStartup.Checked = true;
                    }
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Gagal mengubah pengaturan startup: " + ex.Message, "Fazz Wallpaper", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void TrimWorkingSets()
        {
            try
            {
                NativeMethods.EmptyWorkingSet(Process.GetCurrentProcess().Handle);
                foreach (Process p in Process.GetProcessesByName("msedgewebview2"))
                {
                    try { NativeMethods.EmptyWorkingSet(p.Handle); } catch { }
                    p.Dispose();
                }
            }
            catch { }
        }

        private void OnFormClosing(object sender, FormClosingEventArgs e)
        {
            SystemEvents.DisplaySettingsChanged -= OnDisplayChanged;
            SystemEvents.UserPreferenceChanged -= OnUserPreferenceChanged;
            monitorTimer.Stop();
            if (config.BehindIcons)
            {
                NativeMethods.SetParent(Handle, IntPtr.Zero);
                RefreshDesktopWallpaper();
            }
            if (trayIcon != null)
            {
                trayIcon.Visible = false;
                trayIcon.Dispose();
            }
            if (generatedIcon != null)
            {
                generatedIcon.Dispose();
            }
        }
    }

    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            bool createdNew;
            using (Mutex mutex = new Mutex(true, "Local\\FazzWallpaperSingleInstance", out createdNew))
            {
                if (!createdNew)
                {
                    MessageBox.Show("Fazz Wallpaper sudah berjalan di System Tray (pojok kanan bawah dekat jam).", "Fazz Wallpaper", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return;
                }

                NativeMethods.SetProcessDPIAware();
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new WallpaperHostForm());
            }
        }
    }
}
