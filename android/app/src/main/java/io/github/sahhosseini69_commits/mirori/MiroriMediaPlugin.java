package io.github.sahhosseini69_commits.mirori;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Size;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(
    name = "MiroriMedia",
    permissions = {
        @Permission(
            alias = "media",
            strings = {
                Manifest.permission.READ_MEDIA_IMAGES,
                Manifest.permission.READ_MEDIA_VIDEO,
                Manifest.permission.READ_MEDIA_AUDIO
            }
        ),
        @Permission(
            alias = "legacyStorage",
            strings = {
                Manifest.permission.READ_EXTERNAL_STORAGE
            }
        )
    }
)
public class MiroriMediaPlugin extends Plugin {

    private final ExecutorService executor = Executors.newFixedThreadPool(2);

    private boolean hasMediaPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return getPermissionState("media") == PermissionState.GRANTED;
        }
        return getPermissionState("legacyStorage") == PermissionState.GRANTED;
    }

    private void requestMediaPerm(PluginCall call, String callbackName) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestPermissionForAlias("media", call, callbackName);
        } else {
            requestPermissionForAlias("legacyStorage", call, callbackName);
        }
    }

    @PluginMethod
    public void getGalleryMedia(PluginCall call) {
        if (!hasMediaPermission()) {
            requestMediaPerm(call, "galleryPermCallback");
            return;
        }
        loadGalleryMediaAsync(call);
    }

    @PermissionCallback
    private void galleryPermCallback(PluginCall call) {
        if (hasMediaPermission()) {
            loadGalleryMediaAsync(call);
        } else {
            call.reject("PERMISSION_DENIED");
        }
    }

    private static class TimedItem {
        final long dateAdded;
        final JSObject obj;
        TimedItem(long dateAdded, JSObject obj) {
            this.dateAdded = dateAdded;
            this.obj = obj;
        }
    }

    private void loadGalleryMediaAsync(PluginCall call) {
        final int limit = call.getInt("limit", 48);
        executor.execute(() -> {
            try {
                ContentResolver resolver = getContext().getContentResolver();
                List<TimedItem> items = new ArrayList<>();

                // 1. Photos from MediaStore
                String[] imgCols = {
                    MediaStore.Images.Media._ID,
                    MediaStore.Images.Media.DISPLAY_NAME,
                    MediaStore.Images.Media.MIME_TYPE,
                    MediaStore.Images.Media.SIZE,
                    MediaStore.Images.Media.DATE_ADDED
                };
                try (Cursor c = resolver.query(
                        MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                        imgCols, null, null,
                        MediaStore.Images.Media.DATE_ADDED + " DESC")) {
                    if (c != null) {
                        int count = 0;
                        while (c.moveToNext() && count < limit) {
                            long id = c.getLong(0);
                            Uri uri = ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id);
                            JSObject obj = new JSObject();
                            obj.put("id", "img_" + id);
                            obj.put("type", "image");
                            obj.put("uri", uri.toString());
                            obj.put("name", c.getString(1) != null ? c.getString(1) : "photo.jpg");
                            obj.put("mime", c.getString(2) != null ? c.getString(2) : "image/jpeg");
                            obj.put("size", c.getLong(3));
                            obj.put("thumb", loadThumbnailBase64(resolver, uri, id, false));
                            items.add(new TimedItem(c.getLong(4), obj));
                            count++;
                        }
                    }
                }

                // 2. Videos from MediaStore
                String[] vidCols = {
                    MediaStore.Video.Media._ID,
                    MediaStore.Video.Media.DISPLAY_NAME,
                    MediaStore.Video.Media.MIME_TYPE,
                    MediaStore.Video.Media.SIZE,
                    MediaStore.Video.Media.DURATION,
                    MediaStore.Video.Media.DATE_ADDED
                };
                try (Cursor c = resolver.query(
                        MediaStore.Video.Media.EXTERNAL_CONTENT_URI,
                        vidCols, null, null,
                        MediaStore.Video.Media.DATE_ADDED + " DESC")) {
                    if (c != null) {
                        int count = 0;
                        while (c.moveToNext() && count < limit) {
                            long id = c.getLong(0);
                            Uri uri = ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id);
                            JSObject obj = new JSObject();
                            obj.put("id", "vid_" + id);
                            obj.put("type", "video");
                            obj.put("uri", uri.toString());
                            obj.put("name", c.getString(1) != null ? c.getString(1) : "video.mp4");
                            obj.put("mime", c.getString(2) != null ? c.getString(2) : "video/mp4");
                            obj.put("size", c.getLong(3));
                            obj.put("duration", (int) (c.getLong(4) / 1000L));
                            obj.put("thumb", loadThumbnailBase64(resolver, uri, id, true));
                            items.add(new TimedItem(c.getLong(5), obj));
                            count++;
                        }
                    }
                }

                Collections.sort(items, (a, b) -> Long.compare(b.dateAdded, a.dateAdded));
                JSArray arr = new JSArray();
                int take = Math.min(limit, items.size());
                for (int i = 0; i < take; i++) {
                    arr.put(items.get(i).obj);
                }

                JSObject res = new JSObject();
                res.put("items", arr);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("GALLERY_ERROR", e);
            }
        });
    }

    @PluginMethod
    public void getDeviceMusic(PluginCall call) {
        if (!hasMediaPermission()) {
            requestMediaPerm(call, "musicPermCallback");
            return;
        }
        loadDeviceMusicAsync(call);
    }

    @PermissionCallback
    private void musicPermCallback(PluginCall call) {
        if (hasMediaPermission()) {
            loadDeviceMusicAsync(call);
        } else {
            call.reject("PERMISSION_DENIED");
        }
    }

    private void loadDeviceMusicAsync(PluginCall call) {
        final int limit = call.getInt("limit", 150);
        executor.execute(() -> {
            try {
                ContentResolver resolver = getContext().getContentResolver();
                JSArray tracks = new JSArray();
                String[] cols = {
                    MediaStore.Audio.Media._ID,
                    MediaStore.Audio.Media.TITLE,
                    MediaStore.Audio.Media.ARTIST,
                    MediaStore.Audio.Media.DURATION,
                    MediaStore.Audio.Media.SIZE,
                    MediaStore.Audio.Media.MIME_TYPE,
                    MediaStore.Audio.Media.DISPLAY_NAME
                };
                try (Cursor c = resolver.query(
                        MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                        cols,
                        MediaStore.Audio.Media.IS_MUSIC + " != 0",
                        null,
                        MediaStore.Audio.Media.DATE_ADDED + " DESC")) {
                    if (c != null) {
                        int count = 0;
                        while (c.moveToNext() && count < limit) {
                            long id = c.getLong(0);
                            Uri uri = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id);
                            JSObject obj = new JSObject();
                            obj.put("id", "aud_" + id);
                            obj.put("uri", uri.toString());
                            obj.put("title", c.getString(1) != null ? c.getString(1) : "Unknown");
                            obj.put("artist", c.getString(2) != null ? c.getString(2) : "<unknown>");
                            obj.put("duration", (int) (c.getLong(3) / 1000L));
                            obj.put("size", c.getLong(4));
                            obj.put("mime", c.getString(5) != null ? c.getString(5) : "audio/mpeg");
                            obj.put("name", c.getString(6) != null ? c.getString(6) : "track.mp3");
                            tracks.put(obj);
                            count++;
                        }
                    }
                }
                JSObject res = new JSObject();
                res.put("tracks", tracks);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("MUSIC_ERROR", e);
            }
        });
    }

    @PluginMethod
    public void readImageCompressedBase64(PluginCall call) {
        String uriStr = call.getString("uri");
        if (uriStr == null || uriStr.isEmpty()) {
            call.reject("MISSING_URI");
            return;
        }
        final int maxSide = call.getInt("maxSide", 1080);
        final int quality = call.getInt("quality", 78);

        executor.execute(() -> {
            try {
                ContentResolver resolver = getContext().getContentResolver();
                Uri uri = Uri.parse(uriStr);

                BitmapFactory.Options bounds = new BitmapFactory.Options();
                bounds.inJustDecodeBounds = true;
                try (InputStream is = resolver.openInputStream(uri)) {
                    BitmapFactory.decodeStream(is, null, bounds);
                }

                int inSampleSize = 1;
                int maxDim = Math.max(bounds.outWidth, bounds.outHeight);
                while (maxDim / inSampleSize > maxSide * 2) {
                    inSampleSize *= 2;
                }

                BitmapFactory.Options opts = new BitmapFactory.Options();
                opts.inSampleSize = inSampleSize;
                Bitmap bmp;
                try (InputStream is = resolver.openInputStream(uri)) {
                    bmp = BitmapFactory.decodeStream(is, null, opts);
                }
                if (bmp == null) {
                    call.reject("DECODE_FAILED");
                    return;
                }

                int w = bmp.getWidth();
                int h = bmp.getHeight();
                if (Math.max(w, h) > maxSide) {
                    float scale = (float) maxSide / Math.max(w, h);
                    Bitmap scaled = Bitmap.createScaledBitmap(bmp, Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)), true);
                    if (scaled != bmp) bmp.recycle();
                    bmp = scaled;
                }

                ByteArrayOutputStream out = new ByteArrayOutputStream();
                bmp.compress(Bitmap.CompressFormat.JPEG, quality, out);
                bmp.recycle();

                String dataUrl = "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
                JSObject res = new JSObject();
                res.put("dataUrl", dataUrl);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("IMAGE_READ_FAILED", e);
            }
        });
    }

    @PluginMethod
    public void readMediaBase64(PluginCall call) {
        String uriStr = call.getString("uri");
        if (uriStr == null || uriStr.isEmpty()) {
            call.reject("MISSING_URI");
            return;
        }
        final int maxBytes = call.getInt("maxBytes", 2000000);
        executor.execute(() -> {
            try {
                ContentResolver resolver = getContext().getContentResolver();
                Uri uri = Uri.parse(uriStr);
                ByteArrayOutputStream buffer = new ByteArrayOutputStream();
                try (InputStream is = resolver.openInputStream(uri)) {
                    if (is == null) {
                        call.reject("OPEN_FAILED");
                        return;
                    }
                    byte[] chunk = new byte[16384];
                    int read;
                    int total = 0;
                    while ((read = is.read(chunk)) != -1) {
                        total += read;
                        if (total > maxBytes) {
                            call.reject("FILE_TOO_LARGE");
                            return;
                        }
                        buffer.write(chunk, 0, read);
                    }
                }
                String b64 = Base64.encodeToString(buffer.toByteArray(), Base64.NO_WRAP);
                JSObject res = new JSObject();
                res.put("base64", b64);
                res.put("size", buffer.size());
                call.resolve(res);
            } catch (Exception e) {
                call.reject("READ_FAILED", e);
            }
        });
    }

    private String loadThumbnailBase64(ContentResolver resolver, Uri uri, long id, boolean isVideo) {
        try {
            Bitmap bmp;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                bmp = resolver.loadThumbnail(uri, new Size(240, 240), null);
            } else if (isVideo) {
                bmp = MediaStore.Video.Thumbnails.getThumbnail(resolver, id, MediaStore.Video.Thumbnails.MINI_KIND, null);
            } else {
                bmp = MediaStore.Images.Thumbnails.getThumbnail(resolver, id, MediaStore.Images.Thumbnails.MINI_KIND, null);
            }
            if (bmp == null) return "";
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.JPEG, 68, out);
            bmp.recycle();
            return "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception ignored) {
            return "";
        }
    }
}
