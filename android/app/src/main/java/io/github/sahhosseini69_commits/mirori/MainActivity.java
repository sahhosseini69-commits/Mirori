package io.github.sahhosseini69_commits.mirori;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(MiroriMediaPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // ایجاد کانال اعلان برای اندروید ۸ به بالا
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                "mirori_messages",
                "پیام‌های میروری",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("اعلان پیام‌های جدید میروری");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }

        // درخواست مجوز نوتیفیکیشن در اندروید ۱۳ به بالا
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    this,
                    new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    1001
                );
            }
        }

        // مدیریت دکمه بک گوشی (برگشت از چت و مودال‌ها به جای خروج ناگهانی)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (bridge != null && bridge.getWebView() != null) {
                    bridge.getWebView().evaluateJavascript(
                        "(function(){ if (typeof window.handleMiroriBack === 'function') return window.handleMiroriBack(); return 'exit'; })()",
                        value -> {
                            if (value == null || !value.contains("handled")) {
                                moveTaskToBack(true);
                            }
                        }
                    );
                } else {
                    moveTaskToBack(true);
                }
            }
        });
    }
}