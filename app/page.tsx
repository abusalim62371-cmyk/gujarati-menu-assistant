"use client";

import { useEffect, useState } from "react";
import MicIcon from "./components/MicIcon";
import rawMenu from "./menu.json";

/* ===== TYPES ===== */
type MenuDay = {
  day: string;
  nashto: string;
  lunch: string;
  dinner: string;
};

type MenuData = Record<string, MenuDay>;

const DEFAULT_MENU = rawMenu as unknown as MenuData;

/* ===== WEEK MAP ===== */
const WEEKDAY_WEEK_MAP: Record<string, { week1: number; week2: number }> = {
  monday: { week1: 1, week2: 8 },
  tuesday: { week1: 2, week2: 9 },
  wednesday: { week1: 3, week2: 10 },
  thursday: { week1: 4, week2: 11 },
  friday: { week1: 5, week2: 12 },
  saturday: { week1: 6, week2: 13 },
  sunday: { week1: 7, week2: 14 },
};

/* ===== LOAD MENU ===== */
const loadMenu = (): MenuData => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("menu-14");
    if (saved) {
      const parsed = JSON.parse(saved);

      // migrate bhojan → lunch if needed
      Object.keys(parsed).forEach((k) => {
        if (parsed[k].bhojan && !parsed[k].lunch) {
          parsed[k].lunch = parsed[k].bhojan;
          delete parsed[k].bhojan;
        }
      });

      localStorage.setItem("menu-14", JSON.stringify(parsed));
      return parsed;
    }
  }
  return DEFAULT_MENU;
};

/* ===== NORMALIZE VOICE ===== */
const normalize = (t: string) =>
  t
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace("મંડે", "monday")
    .replace("ટ્યુઝડે", "tuesday")
    .replace("વેનસડે", "wednesday")
    .replace("થર્સડે", "thursday")
    .replace("ફ્રાઇડે", "friday")
    .replace("સેટરડે", "saturday")
    .replace("સન્ડે", "sunday")
    .replace("વિક1", "week1")
    .replace("વિક2", "week2");

export default function Home() {
  const [menuData, setMenuData] = useState<MenuData>({});
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null); // 🔥 popup state
  const [selectedWeek, setSelectedWeek] = useState<1 | 2 | null>(null);
  const [output, setOutput] = useState("");
  const [listening, setListening] = useState(false);
  const [voicePaused, setVoicePaused] = useState(false);

  useEffect(() => {
    setMenuData(loadMenu());
  }, []);

  /* 🔊 Voice */
  const speak = (text: string) => {
    if (voicePaused) return;
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "gu-IN";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  /* 🎤 Voice */
  const startListening = () => {
    if (voicePaused || activeIndex !== null) return;

    const SR =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;

    if (!SR) {
      speak("Chrome બ્રાઉઝર વાપરો");
      return;
    }

    const r = new SR();
    r.lang = "en-IN";
    setListening(true);
    r.start();
    r.onend = () => setListening(false);

    r.onresult = (e: any) => {
      const spoken = normalize(e.results[0][0].transcript);

      for (const day in WEEKDAY_WEEK_MAP) {
        if (spoken.includes(day)) {
          if (!spoken.includes("week1") && !spoken.includes("week2")) {
            speak("Week 1 કે Week 2?");
            return;
          }

          const week = spoken.includes("week1") ? 1 : 2;
          const index =
            week === 1
              ? WEEKDAY_WEEK_MAP[day].week1
              : WEEKDAY_WEEK_MAP[day].week2;

          setSelectedWeek(week);
          setSelectedIndex(index);
          setActiveIndex(index); // 🔥 open popup
          readMenu(index);
          return;
        }
      }

      speak("કયો દિવસ?");
    };
  };

  const readMenu = (index: number) => {
    const d = menuData[index.toString()];
    if (!d) return;

    const msg = `Week ${
      index <= 7 ? 1 : 2
    }. ${d.day}. નાસ્તો ${d.nashto}. Lunch ${d.lunch}. ડિનર ${d.dinner}.`;

    setOutput(msg);
    speak(msg);
  };

  const visibleDays = Object.keys(menuData).filter((k) => {
    const i = Number(k);
    if (!selectedWeek) return true;
    return selectedWeek === 1 ? i <= 7 : i > 7;
  });

  return (
    <div className="app">
      <div className="title">🍴🥗 Ganesh PG Menu</div>
      <div className="subtitle">
        Speak: Monday week 1 / Monday week 2
      </div>

      {/* ORB + VOICE */}
      <div className="orb-wrapper">
        <div
          className={`orb ${listening ? "listening" : ""}`}
          onClick={startListening}
        >
          <MicIcon active={listening} />
        </div>

        <button
          className="voice-toggle"
          onClick={() => {
            setVoicePaused(!voicePaused);
            window.speechSynthesis.cancel();
          }}
        >
          {voicePaused ? "🔇 Voice Paused" : "🔊 Voice On"}
        </button>
      </div>

      {/* Week Selector */}
      <div className="week-tabs">
        <button onClick={() => setSelectedWeek(1)}>Week 1</button>
        <button onClick={() => setSelectedWeek(2)}>Week 2</button>
        <button onClick={() => setSelectedWeek(null)}>All</button>
      </div>

      {/* Day List */}
      <div className="day-list">
        {visibleDays.map((key) => {
          const i = Number(key);
          return (
            <button
              key={key}
              className="day-item"
              onClick={() => {
                setSelectedIndex(i);
                setActiveIndex(i); // 🔥 open popup
                readMenu(i);
              }}
            >
              <strong>
                {menuData[key].day} – Week {i <= 7 ? 1 : 2}
              </strong>
              <span>{menuData[key].nashto}</span>
            </button>
          );
        })}
      </div>

      {/* ===== POPUP MODAL ===== */}
      {activeIndex !== null && menuData[activeIndex] && (
        <div
          className="modal-overlay"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>
              {menuData[activeIndex].day} – Week{" "}
              {activeIndex <= 7 ? 1 : 2}
            </h2>

            <div className="meal">
              <strong>🍳 Nashto</strong>
              <p>{menuData[activeIndex].nashto}</p>
            </div>

            <div className="meal">
              <strong>🍛 Lunch</strong>
              <p>{menuData[activeIndex].lunch}</p>
            </div>

            <div className="meal">
              <strong>🌙 Dinner</strong>
              <p>{menuData[activeIndex].dinner}</p>
            </div>

            <button
              className="close-btn"
              onClick={() => setActiveIndex(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {output && <div className="output">{output}</div>}
    </div>
  );
}
