// Abre la guía en su propia ventana. Los archivos van dentro del .exe y se sirven solo a este equipo (127.0.0.1),
// porque los videos de YouTube no funcionan al abrir la página como archivo.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Guía Valorant")]
[assembly: AssemblyProduct("Guía Valorant")]
[assembly: AssemblyDescription("Guía interactiva de VALORANT en español")]
[assembly: AssemblyVersion("1.4.0.0")]
[assembly: AssemblyFileVersion("1.4.0.0")]

static class Guia
{
    static readonly Dictionary<string, byte[]> archivos = new Dictionary<string, byte[]>(StringComparer.Ordinal);

    [STAThread]
    static void Main(string[] args)
    {
        soloServidor = Array.IndexOf(args, "--solo-servidor") >= 0;
        try
        {
            // Solo un programa sirve la guía. Los demás le piden que abra otra ventana; si justo se está cerrando, toman su lugar.
            using (var turno = new Mutex(false, "GuiaValorant.turno"))
            using (var abrir = new EventWaitHandle(false, EventResetMode.AutoReset, "GuiaValorant.abrir"))
            using (var listo = new EventWaitHandle(false, EventResetMode.AutoReset, "GuiaValorant.listo"))
            {
                for (int intento = 0; intento < 15; intento++)
                {
                    bool mio;
                    try { mio = turno.WaitOne(0); } catch (AbandonedMutexException) { mio = true; }
                    if (mio)
                    {
                        try { abrir.Reset(); listo.Reset(); Servir(abrir, listo); } finally { turno.ReleaseMutex(); }
                        return;
                    }
                    abrir.Set();
                    if (listo.WaitOne(2000)) return;
                }
                throw new Exception("La guía ya está abierta, pero no responde. Ciérrala y vuelve a intentarlo.");
            }
        }
        catch (Exception e)
        {
            MessageBox.Show("No se pudo abrir la guía.\n\n" + e.Message, "Guía Valorant", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    static bool soloServidor;

    static void Servir(EventWaitHandle abrir, EventWaitHandle listo)
    {
        CargarArchivos();
        int puerto;
        TcpListener red = Escuchar(out puerto);
        var hilo = new Thread(delegate () { Atender(red); });
        hilo.IsBackground = true;
        hilo.Start();
        try
        {
            if (soloServidor) Thread.Sleep(Timeout.Infinite);
            string datos = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GuiaValorant");
            Process ventana = AbrirVentana(puerto, datos);
            if (ventana == null)
            {
                Process.Start("http://localhost:" + puerto + "/");
                MessageBox.Show("La guía se abrió en tu navegador.\n\nPulsa Aceptar cuando termines de usarla.", "Guía Valorant");
                return;
            }
            // Se sigue sirviendo mientras haya alguna ventana, aunque la haya abierto otro proceso del navegador
            for (DateTime ultima = DateTime.UtcNow; DateTime.UtcNow - ultima < TimeSpan.FromSeconds(4);)
            {
                if (abrir.WaitOne(400)) { ventana = AbrirVentana(puerto, datos); listo.Set(); ultima = DateTime.UtcNow; }
                if (!ventana.HasExited || EnUso(datos)) ultima = DateTime.UtcNow;
            }
        }
        finally { red.Stop(); }
    }

    // El navegador mantiene este archivo solo mientras usa la carpeta de datos
    static bool EnUso(string datos)
    {
        return File.Exists(Path.Combine(datos, @"msedge\lockfile")) || File.Exists(Path.Combine(datos, @"chrome\lockfile"));
    }

    static void CargarArchivos()
    {
        Assembly yo = Assembly.GetExecutingAssembly();
        foreach (string n in yo.GetManifestResourceNames())
        {
            if (!n.StartsWith("web/", StringComparison.Ordinal)) continue;
            using (Stream s = yo.GetManifestResourceStream(n))
            using (var m = new MemoryStream()) { s.CopyTo(m); archivos[n.Substring(3)] = m.ToArray(); }
        }
    }

    // El puerto fijo conserva las jugadas guardadas; si está ocupado se prueba el siguiente
    static TcpListener Escuchar(out int puerto)
    {
        for (puerto = 4180; puerto < 4200; puerto++)
        {
            var t = new TcpListener(IPAddress.Loopback, puerto);
            t.ExclusiveAddressUse = true;
            try { t.Start(); return t; } catch (SocketException) { }
        }
        throw new Exception("No hay un puerto libre entre 4180 y 4199.");
    }

    static void Atender(TcpListener red)
    {
        while (true)
        {
            TcpClient c;
            try { c = red.AcceptTcpClient(); } catch { return; }
            ThreadPool.QueueUserWorkItem(delegate { try { Responder(c); } catch { } finally { c.Close(); } });
        }
    }

    static void Responder(TcpClient c)
    {
        c.ReceiveTimeout = 5000; c.SendTimeout = 15000;
        NetworkStream s = c.GetStream();
        var l = new StreamReader(s, Encoding.ASCII);
        string pedido = l.ReadLine(), linea;
        if (pedido == null) return;
        while (!string.IsNullOrEmpty(linea = l.ReadLine())) { }
        string[] p = pedido.Split(' ');
        string ruta = p.Length > 1 ? Uri.UnescapeDataString(p[1].Split('?')[0]) : "";
        if (ruta == "/") ruta = "/index.html";
        byte[] cuerpo; string estado = "200 OK", tipo = "text/plain";
        if (p[0] != "GET" && p[0] != "HEAD") { estado = "405 Method Not Allowed"; cuerpo = new byte[0]; }
        else if (archivos.TryGetValue(ruta, out cuerpo))
            tipo = ruta.EndsWith(".html") ? "text/html" : ruta.EndsWith(".css") ? "text/css" : ruta.EndsWith(".js") ? "text/javascript" : "application/octet-stream";
        else { estado = "404 Not Found"; cuerpo = Encoding.UTF8.GetBytes("No encontrado"); }
        byte[] cab = Encoding.ASCII.GetBytes("HTTP/1.1 " + estado + "\r\nContent-Type: " + tipo + "; charset=utf-8\r\nContent-Length: " + cuerpo.Length +
            "\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
        s.Write(cab, 0, cab.Length);
        if (p[0] != "HEAD") s.Write(cuerpo, 0, cuerpo.Length);
        s.Flush();
        c.Client.Shutdown(SocketShutdown.Send);
    }

    static Process AbrirVentana(int puerto, string datos)
    {
        string nav = Navegador("msedge.exe") ?? Navegador("chrome.exe");
        if (nav == null) return null;
        var i = new ProcessStartInfo(nav, "--app=http://localhost:" + puerto + "/ --user-data-dir=\"" + Path.Combine(datos, Path.GetFileNameWithoutExtension(nav)) +
            "\" --window-size=1400,900 --no-first-run --no-default-browser-check --disable-background-mode --disable-sync");
        i.UseShellExecute = false;
        return Process.Start(i);
    }

    static string Navegador(string exe)
    {
        foreach (RegistryKey raiz in new[] { Registry.CurrentUser, Registry.LocalMachine })
            using (RegistryKey k = raiz.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
            {
                string r = k == null ? null : k.GetValue(null) as string;
                if (r != null && File.Exists(r.Trim('"'))) return r.Trim('"');
            }
        return null;
    }
}
