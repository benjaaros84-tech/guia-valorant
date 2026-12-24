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
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class Guia
{
    const string Marca = "guia-valorant";
    static readonly Dictionary<string, byte[]> archivos = new Dictionary<string, byte[]>(StringComparer.Ordinal);

    [STAThread]
    static void Main(string[] args)
    {
        bool soloServidor = Array.IndexOf(args, "--solo-servidor") >= 0;
        try
        {
            string datos = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GuiaValorant");
            bool primero;
            using (var turno = new Mutex(true, "GuiaValorant.unica", out primero))
            {
                if (!primero)
                {
                    // Ya está abierta: se muestra otra ventana usando el servidor que ya corre
                    int p = BuscarAbierta();
                    if (p > 0) AbrirVentana(p, datos);
                    return;
                }
                CargarArchivos();
                int puerto;
                TcpListener red = Escuchar(out puerto);
                var hilo = new Thread(delegate () { Atender(red); });
                hilo.IsBackground = true;
                hilo.Start();
                if (soloServidor) { Thread.Sleep(Timeout.Infinite); return; }

                Process ventana = AbrirVentana(puerto, datos);
                if (ventana != null) ventana.WaitForExit();
                else
                {
                    Process.Start("http://localhost:" + puerto + "/");
                    MessageBox.Show("La guía se abrió en tu navegador.\n\nPulsa Aceptar cuando termines de usarla.", "Guía Valorant");
                }
                red.Stop();
            }
        }
        catch (Exception e)
        {
            MessageBox.Show("No se pudo abrir la guía.\n\n" + e.Message, "Guía Valorant", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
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

    static int BuscarAbierta()
    {
        for (int intento = 0; intento < 5; intento++)
        {
            for (int p = 4180; p < 4200; p++)
            {
                try
                {
                    var r = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + p + "/__guia");
                    r.Timeout = 400; r.Proxy = null;
                    using (WebResponse w = r.GetResponse())
                    using (var l = new StreamReader(w.GetResponseStream())) if (l.ReadToEnd() == Marca) return p;
                }
                catch (WebException) { }
            }
            Thread.Sleep(300);
        }
        return 0;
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
        else if (ruta == "/__guia") cuerpo = Encoding.ASCII.GetBytes(Marca);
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
