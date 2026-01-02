"use client";

import { useEffect, useState } from "react";
import rawMenu from "../menu.json";

/* ===== TYPES ===== */
type MenuDay = {
  day: string;
  nashto: string;
  lunch: string;
  dinner: string;
};

type MenuData = Record<string, MenuDay>;

const DEFAULT_MENU = rawMenu as unknown as MenuData;

export default function AdminWeeklyGrid() {
  const [menu, setMenu] = useState<MenuData>({});

  /* Load menu */
  useEffect(() => {
    const saved = localStorage.getItem("menu-14");
    if (saved) {
      setMenu(JSON.parse(saved));
    } else {
      setMenu(DEFAULT_MENU);
    }
  }, []);

  /* Update cell */
  const updateCell = (
    dayIndex: string,
    field: keyof MenuDay,
    value: string
  ) => {
    setMenu((prev) => ({
      ...prev,
      [dayIndex]: {
        ...prev[dayIndex],
        [field]: value,
      },
    }));
  };

  /* Save menu */
  const saveMenu = () => {
    localStorage.setItem("menu-14", JSON.stringify(menu));
    alert("✅ Menu saved successfully");
  };

  return (
    <div style={{ padding: 20, color: "#fff" }}>
      <h1>🛠️ 14-Day Menu – Weekly Grid</h1>
      <p>Edit like a real hostel menu chart</p>

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: 20,
          }}
        >
          <thead>
            <tr>
              <th>Day</th>
              <th>Breakfast</th>
              <th>Lunch</th>
              <th>Dinner</th>
            </tr>
          </thead>

          <tbody>
            {Object.keys(menu).map((key) => (
              <tr key={key}>
                <td>
                  <strong>
                    Day {key} <br />
                    <small>{menu[key].day}</small>
                  </strong>
                </td>

                <td>
                  <input
                    value={menu[key].nashto}
                    onChange={(e) =>
                      updateCell(key, "nashto", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    value={menu[key].lunch}
                    onChange={(e) =>
                      updateCell(key, "lunch", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    value={menu[key].dinner}
                    onChange={(e) =>
                      updateCell(key, "dinner", e.target.value)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={saveMenu}
        style={{
          marginTop: 20,
          padding: "12px 20px",
          background: "#22c55e",
          color: "#000",
          fontSize: 16,
          borderRadius: 8,
          cursor: "pointer",
        }}
      >
        💾 Save Menu
      </button>
    </div>
  );
}
