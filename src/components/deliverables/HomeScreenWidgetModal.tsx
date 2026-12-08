import React, { useState } from 'react';
import { Check, Code2, Copy, ExternalLink, MapPin, Quote, Smartphone, X } from 'lucide-react';
import { getTodayQuote } from '../../data/quotes';
import { formatRentRange, PG_ASSETS } from '../../data/seedPgs';
import { PGHostel } from '../../types/pg';

interface HomeScreenWidgetModalProps {
  latestPg?: PGHostel;
  onTapWidgetOpenApp: () => void;
  onTapWidgetOpenPg: (pg: PGHostel) => void;
  onClose: () => void;
}

const ANDROID_WIDGET_CODE = `// Android Native Home Screen Widget (AppWidgetProvider.kt)
// Bridges SharedPreferences updated by React Native / FCM daily quote & latest PG
package com.pgistay.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews
import com.pgistay.app.MainActivity
import com.pgistay.app.R

class PgiStayWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val prefs = context.getSharedPreferences("pgi_stay_widget", Context.MODE_PRIVATE)
    val quote = prefs.getString("daily_quote", "Small consistent steps each morning build your future.")
    val latestPg = prefs.getString("latest_pg", "Sri Sai Green Residency PG · Rs. 8,000 - Rs. 10,000")
    val latestPgId = prefs.getString("latest_pg_id", "")

    for (appWidgetId in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_pgi_stay)
      views.setTextViewText(R.id.widget_quote_text, quote)
      views.setTextViewText(R.id.widget_latest_pg, latestPg)

      val launchIntent = Intent(context, MainActivity::class.java).apply {
        action = Intent.ACTION_VIEW
        data = Uri.parse("pgistay://pg/$latestPgId")
      }
      val pending = PendingIntent.getActivity(
        context, 0, launchIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
      )
      views.setOnClickPendingIntent(R.id.widget_root, pending)
      manager.updateAppWidget(appWidgetId, views)
    }
  }
}`;

export const HomeScreenWidgetModal: React.FC<HomeScreenWidgetModalProps> = ({
  latestPg,
  onTapWidgetOpenApp,
  onTapWidgetOpenPg,
  onClose,
}) => {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'code'>('android');
  const [copiedCode, setCopiedCode] = useState(false);
  const quote = getTodayQuote();

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(ANDROID_WIDGET_CODE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] flex flex-col overflow-hidden shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-[#E2E7DC] dark:bg-[#24352B] mx-auto mt-3 sm:hidden" />

        <div className="px-5 py-4 border-b border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">Home Screen Widget Studio</h2>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              Section 5.3 — Daily motivational quote + latest PG added. Tap any widget to open the app.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close widget studio"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-4 flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B]">
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                platform === 'android' ? 'bg-[#1E4D2B] text-white' : 'text-[#54665A] dark:text-[#9DB0A2]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Android Widget
            </button>
            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                platform === 'ios' ? 'bg-[#1E4D2B] text-white' : 'text-[#54665A] dark:text-[#9DB0A2]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> iOS WidgetKit
            </button>
            <button
              type="button"
              onClick={() => setPlatform('code')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                platform === 'code' ? 'bg-[#1E4D2B] text-white' : 'text-[#54665A] dark:text-[#9DB0A2]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> Native Android Code
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {platform === 'code' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Android AppWidgetProvider (Kotlin / React Native Native Module)
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E4D2B] text-white text-xs font-medium"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Copied' : 'Copy Kotlin Snippet'}
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-[#0D1510] text-[#E6EFE8] text-xs font-mono overflow-x-auto leading-relaxed">
                {ANDROID_WIDGET_CODE}
              </pre>
            </div>
          ) : (
            /* Simulated Phone Home Screen Canvas */
            <div className="rounded-3xl bg-gradient-to-br from-[#1A2B20] via-[#132219] to-[#0B140F] p-5 sm:p-6 text-white space-y-5 border border-[#24352B]">
              <div className="flex items-center justify-between text-xs text-white/70 font-mono">
                <span>08:00 AM</span>
                <span>{platform === 'android' ? 'Android 15 · Material You' : 'iOS 18 · WidgetKit'}</span>
              </div>

              {/* 4x2 Interactive Home Screen Widget */}
              <div
                className={`w-full text-left transition-transform active:scale-[0.99] ${
                  platform === 'android'
                    ? 'rounded-[28px] bg-[#F7F8F4] text-[#142218] p-4 shadow-xl'
                    : 'rounded-[22px] bg-white/95 backdrop-blur-md text-[#142218] p-4 shadow-xl'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onTapWidgetOpenApp();
                      onClose();
                    }}
                    className="flex items-center gap-2 text-left"
                  >
                    <img
                      src={PG_ASSETS.appIcon}
                      alt="PGI Stay"
                      className="w-6 h-6 rounded-md object-cover"
                    />
                    <span className="font-display font-bold text-xs text-[#1E4D2B]">PGI Stay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTapWidgetOpenApp();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97706] hover:underline"
                  >
                    Open App <ExternalLink className="w-3 h-3" />
                  </button>
                </div>

                {/* Daily Quote Block */}
                <button
                  type="button"
                  onClick={() => {
                    onTapWidgetOpenApp();
                    onClose();
                  }}
                  className="w-full text-left p-3 rounded-2xl bg-[#1E4D2B] text-white space-y-1.5 hover:bg-[#173D22] transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-[10px] text-white/75 font-medium">
                    <Quote className="w-3 h-3 text-[#F59E0B]" />
                    Today’s Motivation
                  </div>
                  <p className="text-xs sm:text-sm font-medium leading-snug">
                    “{quote.text}”
                  </p>
                </button>

                {/* Latest PG Added Optional Extra */}
                {latestPg && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapWidgetOpenPg(latestPg);
                      onClose();
                    }}
                    className="mt-2.5 w-full text-left p-2.5 rounded-xl bg-white border border-[#E2E7DC] hover:border-[#1E4D2B] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-[#D97706]">Latest PG Added</p>
                      <p className="text-xs font-bold text-[#142218] truncate">{latestPg.name}</p>
                      <p className="text-[11px] text-[#54665A] flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#1E4D2B] shrink-0" />
                        {latestPg.area} · {formatRentRange(latestPg.rentMin, latestPg.rentMax)}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#1E4D2B] shrink-0">View →</span>
                  </button>
                )}
              </div>

              {/* Simulated App Icons Dock */}
              <div className="grid grid-cols-4 gap-3 pt-2 text-center">
                {['PGI Stay', 'Maps', 'Calendar', 'Messages'].map((app, i) => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => {
                      if (i === 0) {
                        onTapWidgetOpenApp();
                        onClose();
                      }
                    }}
                    className="flex flex-col items-center gap-1.5"
                  >
                    {i === 0 ? (
                      <img
                        src={PG_ASSETS.appIcon}
                        alt="PGI Stay icon"
                        className="w-12 h-12 rounded-2xl object-cover shadow-md border border-white/20"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10" />
                    )}
                    <span className="text-[10px] text-white/75">{app}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
