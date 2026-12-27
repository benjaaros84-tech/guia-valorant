package cl.guia.valorant;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Muestra la guía, que va dentro de la app. Imágenes y videos vienen de internet. */
public class Principal extends Activity {
    /* Los archivos salen de la app, pero con una dirección https: YouTube rechaza los videos sin un origen web. */
    private static final String SITIO = "benjaaros84-tech.github.io", BASE = "/guia-valorant/";
    private static final int ELEGIR = 1, GUARDAR = 2;
    private FrameLayout caja;
    private WebView web;
    private View video;
    private WebChromeClient.CustomViewCallback cierraVideo;
    private ValueCallback<Uri[]> elegido;
    private String pendiente;

    @Override protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        caja = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF070D16);
        caja.addView(web, llena());
        setContentView(caja);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Puente(), "AppAndroid");
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new Ventana());
        if (estado == null || web.restoreState(estado) == null) web.loadUrl("https://" + SITIO + BASE);
    }

    private static ViewGroup.LayoutParams llena() {
        return new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    }

    private void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    private class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!SITIO.equals(u.getHost())) return null;
            String p = u.getPath() == null ? "" : u.getPath();
            p = p.startsWith(BASE) ? p.substring(BASE.length()) : p;
            if (p.isEmpty()) p = "index.html";
            try { return new WebResourceResponse(tipo(p), "utf-8", getAssets().open(p)); }
            catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", null, new ByteArrayInputStream(new byte[0])); }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!r.isForMainFrame() || SITIO.equals(u.getHost())) return false;
            if (!"https".equals(u.getScheme())) return true;
            try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
            catch (ActivityNotFoundException e) { aviso("No hay una app para abrir ese enlace."); }
            return true;
        }
    }

    private static String tipo(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    private class Ventana extends WebChromeClient {
        /* Video en pantalla completa */
        @Override public void onShowCustomView(View v, CustomViewCallback c) {
            if (video != null) { c.onCustomViewHidden(); return; }
            video = v;
            cierraVideo = c;
            caja.addView(v, llena());
            web.setVisibility(View.GONE);
            caja.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }

        @Override public void onHideCustomView() {
            if (video == null) return;
            caja.removeView(video);
            video = null;
            web.setVisibility(View.VISIBLE);
            caja.setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
            cierraVideo.onCustomViewHidden();
        }

        /* Importar jugadas y elegir capturas */
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
            if (elegido != null) elegido.onReceiveValue(null);
            elegido = c;
            boolean imagen = p.getAcceptTypes().length > 0 && p.getAcceptTypes()[0].startsWith("image");
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(imagen ? "image/*" : "*/*");
            try { startActivityForResult(i, ELEGIR); }
            catch (ActivityNotFoundException e) { elegido = null; return false; }
            return true;
        }
    }

    /** Lo que la web puede pedirle al teléfono: guardar una jugada donde elija el usuario. */
    public class Puente {
        @JavascriptInterface public void guardar(String nombre, String texto) {
            runOnUiThread(() -> {
                pendiente = texto;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre);
                try { startActivityForResult(i, GUARDAR); }
                catch (ActivityNotFoundException e) { aviso("No se pudo abrir el selector de archivos."); }
            });
        }
    }

    @Override protected void onActivityResult(int que, int res, Intent d) {
        super.onActivityResult(que, res, d);
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (que == ELEGIR && elegido != null) {
            elegido.onReceiveValue(u == null ? null : new Uri[] { u });
            elegido = null;
        }
        if (que == GUARDAR && u != null && pendiente != null) {
            try (OutputStream o = getContentResolver().openOutputStream(u)) {
                o.write(pendiente.getBytes(StandardCharsets.UTF_8));
                aviso("Jugada exportada.");
            } catch (IOException | RuntimeException e) { aviso("No se pudo guardar el archivo."); }
            pendiente = null;
        }
    }

    @Override public void onBackPressed() {
        if (video != null) web.getWebChromeClient().onHideCustomView();
        else if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { caja.removeAllViews(); web.destroy(); super.onDestroy(); }
}
