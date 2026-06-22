import { useState, useEffect, useMemo } from "react";
import { Plus, X, Check, Baby, ListChecks, Briefcase, BookOpen, Calendar } from "lucide-react";

// ---- 기본 데이터 ----
const DEFAULT_DUE_DATE = "";

const DEFAULT_ITEMS = {
  prep: [
    { id: "p1", text: "아기 침대 / 범퍼침대", done: false },
    { id: "p2", text: "카시트", done: false },
    { id: "p3", text: "유모차", done: false },
    { id: "p4", text: "젖병 & 소독기", done: false },
    { id: "p5", text: "신생아용 기저귀", done: false },
    { id: "p6", text: "물티슈", done: false },
    { id: "p7", text: "신생아 배냇저고리/속싸개", done: false },
    { id: "p8", text: "분유 (모유 안 나올 경우 대비)", done: false },
  ],
  bag: [
    { id: "b1", text: "엄마 수유복 / 환자복", done: false },
    { id: "b2", text: "산모 패드", done: false },
    { id: "b3", text: "세면도구", done: false },
    { id: "b4", text: "충전기 & 보조배터리", done: false },
    { id: "b5", text: "아기 외출복 (퇴원용)", done: false },
    { id: "b6", text: "아기 속싸개", done: false },
    { id: "b7", text: "신분증 / 산모수첩 / 보험서류", done: false },
  ],
  routine: [
    { id: "r1", text: "병원 출산 가방 미리 싸두기 (36주 전)", done: false },
    { id: "r2", text: "산후조리원 예약 확인", done: false },
    { id: "r3", text: "출산휴가/육아휴직 신청서 제출", done: false },
    { id: "r4", text: "비상연락망 정리 (남편/가족/병원)", done: false },
    { id: "r5", text: "출산 후 출생신고 절차 미리 알아두기", done: false },
  ],
};

const TABS = [
  { key: "prep", label: "준비물", icon: ListChecks },
  { key: "bag", label: "출산 가방", icon: Briefcase },
  { key: "routine", label: "체크할 일", icon: BookOpen },
];

const STORAGE_KEY = "babyprep_data_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore
  }
  return { dueDate: DEFAULT_DUE_DATE, items: DEFAULT_ITEMS, babyName: "" };
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignore
  }
}

function dDayLabel(dueDate) {
  if (!dueDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
  return diff;
}

function Checklist({ items, onToggle, onDelete, onAdd }) {
  const [text, setText] = useState("");
  const doneCount = items.filter((i) => i.done).length;

  function handleAdd(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onAdd(t);
    setText("");
  }

  return (
    <div>
      <div className="progress-row">
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: items.length
                ? `${(doneCount / items.length) * 100}%`
                : "0%",
            }}
          />
        </div>
        <span className="progress-label">
          {doneCount} / {items.length}
        </span>
      </div>

      <ul className="list">
        {items.map((item) => (
          <li key={item.id} className={`list-item ${item.done ? "done" : ""}`}>
            <button
              className="checkbox"
              onClick={() => onToggle(item.id)}
              aria-label={item.done ? "완료 취소" : "완료 표시"}
            >
              {item.done && <Check size={14} strokeWidth={3} />}
            </button>
            <span className="item-text">{item.text}</span>
            <button
              className="delete-btn"
              onClick={() => onDelete(item.id)}
              aria-label="삭제"
            >
              <X size={15} />
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <li className="empty-row">아직 항목이 없어요. 아래에서 추가해보세요.</li>
        )}
      </ul>

      <form className="add-row" onSubmit={handleAdd}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="항목 추가하기..."
        />
        <button type="submit" aria-label="추가">
          <Plus size={18} />
        </button>
      </form>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [activeTab, setActiveTab] = useState("prep");
  const [editingDate, setEditingDate] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const dday = useMemo(() => dDayLabel(state.dueDate), [state.dueDate]);

  function updateItems(tabKey, updater) {
    setState((prev) => ({
      ...prev,
      items: {
        ...prev.items,
        [tabKey]: updater(prev.items[tabKey]),
      },
    }));
  }

  function handleToggle(tabKey, id) {
    updateItems(tabKey, (list) =>
      list.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
    );
  }

  function handleDelete(tabKey, id) {
    updateItems(tabKey, (list) => list.filter((i) => i.id !== id));
  }

  function handleAdd(tabKey, text) {
    updateItems(tabKey, (list) => [
      ...list,
      { id: `${tabKey}_${Date.now()}`, text, done: false },
    ]);
  }

  const totalDone = Object.values(state.items).flat().filter((i) => i.done).length;
  const totalAll = Object.values(state.items).flat().length;

  return (
    <div className="page">
      <div className="paper">
        <header className="header">
          <div className="header-top">
            <Baby size={22} className="header-icon" />
            <span className="header-tag">우리 아기 준비 다이어리</span>
          </div>
          <h1 className="header-title">
            {state.babyName ? `${state.babyName} 맞이 준비` : "애기두리 맞이 준비"}
          </h1>

          <div className="dday-row">
            <Calendar size={16} className="dday-icon" />
            {editingDate ? (
              <input
                type="date"
                autoFocus
                value={state.dueDate}
                onChange={(e) =>
                  setState((p) => ({ ...p, dueDate: e.target.value }))
                }
                onBlur={() => setEditingDate(false)}
                className="date-input"
              />
            ) : (
              <button
                className="dday-text"
                onClick={() => setEditingDate(true)}
              >
                {state.dueDate
                  ? `출산예정일 ${state.dueDate}`
                  : "출산예정일을 입력해주세요"}
              </button>
            )}
            {dday !== null && (
              <span className={`dday-badge ${dday < 0 ? "past" : ""}`}>
                {dday === 0
                  ? "오늘이 예정일!"
                  : dday > 0
                  ? `D-${dday}`
                  : `D+${Math.abs(dday)}`}
              </span>
            )}
          </div>

          <div className="overall-row">
            전체 진행률 {totalAll ? Math.round((totalDone / totalAll) * 100) : 0}%
            <span className="overall-sub"> · {totalDone}/{totalAll}개 완료</span>
          </div>
        </header>

        <nav className="tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count = state.items[tab.key].length;
            const done = state.items[tab.key].filter((i) => i.done).length;
            return (
              <button
                key={tab.key}
                className={`tab ${activeTab === tab.key ? "active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
                <span className="tab-count">{done}/{count}</span>
              </button>
            );
          })}
        </nav>

        <main className="content">
          <Checklist
            items={state.items[activeTab]}
            onToggle={(id) => handleToggle(activeTab, id)}
            onDelete={(id) => handleDelete(activeTab, id)}
            onAdd={(text) => handleAdd(activeTab, text)}
          />
        </main>

        <footer className="footer">
          기록은 이 브라우저에 자동 저장돼요. 편하게 체크하고 수정해보세요 ✏️
        </footer>
      </div>

      <style>{`
        :root {
          --cream: #FBF7EF;
          --paper: #FFFDF8;
          --ink: #2E2A24;
          --ink-soft: #6B6457;
          --line: #E5DDC8;
          --accent: #C97B5A;
          --accent-soft: #F0DCC9;
          --mint: #7FA68E;
        }

        * {
          box-sizing: border-box;
        }

        .page {
          min-height: 100vh;
          background: var(--cream);
          background-image:
            radial-gradient(circle at 1px 1px, rgba(46,42,36,0.05) 1px, transparent 0);
          background-size: 22px 22px;
          display: flex;
          justify-content: center;
          padding: 40px 16px;
          font-family: 'Apple SD Gothic Neo', 'Pretendard', -apple-system, sans-serif;
          color: var(--ink);
        }

        .paper {
          width: 100%;
          max-width: 480px;
          background: var(--paper);
          border-radius: 22px;
          box-shadow: 0 1px 2px rgba(46,42,36,0.04), 0 12px 32px rgba(46,42,36,0.10);
          overflow: hidden;
          border: 1px solid var(--line);
        }

        .header {
          padding: 28px 28px 18px;
          border-bottom: 1px dashed var(--line);
          position: relative;
        }

        .header-top {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--accent);
          margin-bottom: 10px;
        }

        .header-icon {
          flex-shrink: 0;
        }

        .header-tag {
          font-size: 12.5px;
          font-weight: 600;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }

        .header-title {
          font-size: 26px;
          font-weight: 800;
          margin: 0 0 16px;
          letter-spacing: -0.02em;
          line-height: 1.3;
        }

        .dday-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }

        .dday-icon {
          color: var(--ink-soft);
          flex-shrink: 0;
        }

        .dday-text {
          background: none;
          border: none;
          font-size: 14px;
          color: var(--ink-soft);
          cursor: pointer;
          padding: 2px 0;
          text-decoration: underline;
          text-decoration-color: var(--line);
          text-underline-offset: 3px;
          font-family: inherit;
        }

        .date-input {
          font-size: 14px;
          padding: 4px 8px;
          border: 1px solid var(--line);
          border-radius: 8px;
          font-family: inherit;
          color: var(--ink);
          background: var(--cream);
        }

        .dday-badge {
          margin-left: auto;
          background: var(--accent);
          color: white;
          font-size: 12.5px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 100px;
        }

        .dday-badge.past {
          background: var(--mint);
        }

        .overall-row {
          font-size: 13px;
          color: var(--ink-soft);
          font-weight: 600;
        }

        .overall-sub {
          font-weight: 400;
          opacity: 0.8;
        }

        .tabs {
          display: flex;
          gap: 4px;
          padding: 14px 16px 0;
        }

        .tab {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 10px 4px 12px;
          background: none;
          border: none;
          border-bottom: 2px solid transparent;
          color: var(--ink-soft);
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          transition: color 0.15s, border-color 0.15s;
        }

        .tab.active {
          color: var(--accent);
          border-bottom-color: var(--accent);
        }

        .tab-count {
          font-size: 11px;
          font-weight: 500;
          opacity: 0.75;
        }

        .content {
          padding: 20px 24px 8px;
          min-height: 280px;
        }

        .progress-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .progress-track {
          flex: 1;
          height: 6px;
          background: var(--accent-soft);
          border-radius: 100px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--accent);
          border-radius: 100px;
          transition: width 0.25s ease;
        }

        .progress-label {
          font-size: 12px;
          font-weight: 700;
          color: var(--ink-soft);
          white-space: nowrap;
        }

        .list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .list-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 4px;
          border-bottom: 1px solid var(--line);
        }

        .checkbox {
          width: 21px;
          height: 21px;
          border-radius: 7px;
          border: 1.5px solid var(--ink-soft);
          background: var(--paper);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          color: white;
          transition: background 0.15s, border-color 0.15s;
        }

        .list-item.done .checkbox {
          background: var(--mint);
          border-color: var(--mint);
        }

        .item-text {
          flex: 1;
          font-size: 14.5px;
          line-height: 1.4;
        }

        .list-item.done .item-text {
          color: var(--ink-soft);
          text-decoration: line-through;
          text-decoration-color: var(--ink-soft);
        }

        .delete-btn {
          background: none;
          border: none;
          color: var(--ink-soft);
          opacity: 0;
          cursor: pointer;
          padding: 4px;
          flex-shrink: 0;
          transition: opacity 0.15s;
        }

        .list-item:hover .delete-btn {
          opacity: 0.6;
        }

        .delete-btn:hover {
          opacity: 1 !important;
          color: var(--accent);
        }

        .empty-row {
          padding: 24px 4px;
          text-align: center;
          color: var(--ink-soft);
          font-size: 13.5px;
        }

        .add-row {
          display: flex;
          gap: 8px;
          margin-top: 14px;
          padding-top: 14px;
        }

        .add-row input {
          flex: 1;
          border: 1px solid var(--line);
          background: var(--cream);
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 14px;
          font-family: inherit;
          color: var(--ink);
        }

        .add-row input:focus {
          outline: 2px solid var(--accent-soft);
          outline-offset: 1px;
        }

        .add-row button {
          width: 40px;
          border-radius: 10px;
          border: none;
          background: var(--accent);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
        }

        .add-row button:hover {
          background: #B56A4B;
        }

        .footer {
          text-align: center;
          font-size: 12px;
          color: var(--ink-soft);
          padding: 16px 24px 24px;
        }

        button:focus-visible, input:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        @media (max-width: 380px) {
          .header { padding: 22px 20px 16px; }
          .content { padding: 18px 18px 8px; }
          .header-title { font-size: 22px; }
        }
      `}</style>
    </div>
  );
}
