package com.aynbeirut.roly;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // Presses the game's own close or back button, if Settings or the deck list is open.
    private static final String GO_BACK = """
        (() => {
          const id = x => document.getElementById(x), home = id('home');
          const button = id('settings')?.open ? id('closeSettings')
            : home && !home.hidden && home.dataset.view === 'decks' ? id('shellBack') : null;
          button?.click();
          return !!button;
        })()
        """;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Back closes Settings or the deck list. Anywhere else it leaves the app, keeping the current deck in memory.
        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        getBridge()
                            .getWebView()
                            .evaluateJavascript(GO_BACK, handled -> {
                                if (!"true".equals(handled)) moveTaskToBack(true);
                            });
                    }
                }
            );
    }
}
