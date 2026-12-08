package com.pgi.pgistay;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.util.Calendar;

public class PGIStayWidgetProvider extends AppWidgetProvider {

    private static final String[] QUOTES = new String[] {
        "Small daily progress builds extraordinary careers.",
        "Consistency turns quiet mornings into lasting breakthroughs.",
        "Every new city begins with one comfortable step.",
        "Focus on craft today; confidence follows tomorrow.",
        "Great journeys start from a peaceful place to rest.",
        "Stay curious, stay disciplined, and let results speak.",
        "Your environment shapes your energy—choose growth every day."
    };

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        int dayIndex = Calendar.getInstance().get(Calendar.DAY_OF_YEAR) % QUOTES.length;
        String dailyQuote = QUOTES[dayIndex];

        for (int appWidgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_pgi_stay);
            views.setTextViewText(R.id.widget_quote_text, "\"" + dailyQuote + "\"");
            views.setTextViewText(
                R.id.widget_latest_pg,
                "Latest PG: Sri Sai Green Residency · Pallavaram · Rs. 8,000 - 10,000"
            );

            Intent launchIntent = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
            if (launchIntent == null) {
                launchIntent = new Intent(context, MainActivity.class);
            }
            launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

            PendingIntent pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

            appWidgetManager.updateAppWidget(appWidgetId, views);
        }
    }
}
