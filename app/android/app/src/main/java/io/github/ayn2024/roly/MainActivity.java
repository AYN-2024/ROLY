package io.github.ayn2024.roly;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // Sends the game its own Escape shortcut, only while a dialog is open.
    private static final String CLOSE_DIALOG = """
        (() => {
          if (!document.querySelector('dialog[open]')) return false;
          window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', cancelable: true}));
          return true;
        })()
        """;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Back closes Settings. Anywhere else it leaves the app, keeping the current deck in memory.
        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        getBridge()
                            .getWebView()
                            .evaluateJavascript(CLOSE_DIALOG, closed -> {
                                if (!"true".equals(closed)) moveTaskToBack(true);
                            });
                    }
                }
            );
    }
}
