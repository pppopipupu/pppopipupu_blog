"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const RemasteredCottageScene = dynamic(
  () => import("./remaster/RemasteredCottageScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1b182a",
          color: "#ffc266",
          fontFamily: "monospace",
          fontSize: "1.15rem",
        }}
      >
        <span className="blink-text">LOADING GEMINI 4 HYDROGEN REMASTER COTTAGE...</span>
      </div>
    ),
  }
);

const RemasteredLineVillageScene = dynamic(
  () => import("./remaster/RemasteredLineVillageScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f2ece1",
          color: "#181615",
          fontFamily: "monospace",
          fontSize: "1.15rem",
        }}
      >
        <span className="blink-text">LOADING GEMINI 4 HYDROGEN REMASTER VILLAGE...</span>
      </div>
    ),
  }
);

const NeonMedievalTownScene = dynamic(
  () => import("./neon-town/NeonMedievalTownScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f4efe4",
          color: "#171412",
          fontFamily: "monospace",
          fontSize: "1.15rem",
        }}
      >
        <span className="blink-text">LOADING GEMINI 4 NEON GRAND MEDIEVAL TOWN...</span>
      </div>
    ),
  }
);

const NeonFantasyVillaScene = dynamic(
  () => import("./neon-villa/NeonFantasyVillaScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#141b2d",
          color: "#ffdf8c",
          fontFamily: "monospace",
          fontSize: "1.15rem",
        }}
      >
        <span className="blink-text">LOADING GEMINI 4 NEON FANTASY VILLA...</span>
      </div>
    ),
  }
);

const VaporwaveCityScene = dynamic(
  () => import("./vaporwave-city/VaporwaveCityScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #0b0220 0%, #3c096c 55%, #ff2a85 100%)",
          color: "#00f5ff",
          fontFamily: '"Comic Sans MS", "Comic Sans", "Maple Mono NL", monospace',
          fontSize: "1.2rem",
          textShadow: "-2px 0 #ff2a85, 2px 0 #00f5ff, 0 0 14px #ff2a85",
        }}
      >
        <span className="blink-text">╔══ LOADING 蒸汽波 3D 梦幻都市 ◈ VAPORWAVE CITY ══╗</span>
      </div>
    ),
  }
);

const TerrariaTowerScene = dynamic(
  () => import("./terraria-tower/TerrariaTowerScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #3c2f4d 0%, #6b4e5c 100%)",
          color: "#ffd966",
          fontFamily: '"Comic Sans MS", "Comic Sans", "Maple Mono NL", monospace',
          fontSize: "1.15rem",
        }}
      >
        <span className="blink-text">LOADING 泰拉瑞亚 3D 剖面高塔...</span>
      </div>
    ),
  }
);

const CozyRoomScene = dynamic(() => import("./CozyRoomScene"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "700px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0a0a1a",
        color: "#00ff00",
        fontFamily: "monospace",
        fontSize: "1.2rem",
      }}
    >
      <span className="blink-text">LOADING 3D COZY ROOM...</span>
    </div>
  ),
});

const LineArtScene = dynamic(() => import("./LineArtScene"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "700px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ffffff",
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "1.2rem",
      }}
    >
      <span className="blink-text">LOADING 3D LINE ART...</span>
    </div>
  ),
});

const AstraScene = dynamic(() => import("./astra/AstraScene"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 700, display: "grid", placeItems: "center", background: "#15142f", color: "#ffddaa" }}>
      ✦ ASTRA · 正在搭建场景…
    </div>
  ),
});

const astraScenes = [
  ["cottage", "山村大别墅 · 雪岭山庄"],
  ["village", "消隐线村庄 · 河湾小镇"],
  ["city", "Vaporwave Y2K · 霓虹潮汐湾"],
] as const;

type VersionId = "remaster" | "legacy" | "astra";
type SceneId =
  | "cottage"
  | "village"
  | "neon-town"
  | "neon-villa"
  | "vaporwave-city"
  | "terraria-tower";

const VERSION_BTN_BASE: React.CSSProperties = {
  fontFamily: "monospace",
  fontSize: "0.95rem",
  padding: "8px 18px",
  cursor: "pointer",
  border: "3px outset #00ffff",
  color: "#00ffff",
  backgroundColor: "#000055",
};

const VERSION_BTN_ACTIVE: React.CSSProperties = {
  ...VERSION_BTN_BASE,
  color: "#000000",
  backgroundColor: "#00ffff",
  fontWeight: "bold",
};

const BTN_BASE: React.CSSProperties = {
  fontFamily: "monospace",
  fontSize: "1rem",
  padding: "8px 18px",
  cursor: "pointer",
  border: "3px outset #ff00ff",
  color: "#00ff00",
  backgroundColor: "#000080",
};

const BTN_ACTIVE: React.CSSProperties = {
  ...BTN_BASE,
  color: "#ffffff",
  backgroundColor: "#ff00ff",
  fontWeight: "bold",
};

export default function DynamicCozyRoom() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [version, setVersion] = useState<VersionId>("remaster");
  const [scene, setScene] = useState<SceneId>("cottage");
  const [astra, setAstra] = useState<(typeof astraScenes)[number][0]>("cottage");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let active = true;
    const io = new IntersectionObserver(
      (entries) => {
        if (!active) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setMounted(true);
            setInView(true);
          } else {
            setInView(false);
          }
        });
      },
      { rootMargin: "300px 0px 300px 0px" }
    );
    io.observe(el);
    return () => {
      active = false;
      io.disconnect();
    };
  }, []);

  const frameloop = inView ? "always" : "never";
  const isNeonScene =
    scene === "neon-town" ||
    scene === "neon-villa" ||
    scene === "vaporwave-city" ||
    scene === "terraria-tower";

  const handleVersionChange = (nextVersion: VersionId) => {
    setVersion(nextVersion);
    if (isNeonScene && nextVersion !== "astra") {
      setScene("village");
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: "92%",
        maxWidth: "1100px",
        border: "5px outset #ff00ff",
        backgroundColor: "#000080",
        padding: "20px",
        marginBottom: "50px",
        boxShadow: "10px 10px 0px #00ffff",
      }}
    >
      <h2
        className="rainbow-text blink-text"
        style={{
          fontSize: "2.2rem",
          textAlign: "center",
          margin: "0 0 12px 0",
          textTransform: "uppercase",
        }}
      >
        ★★★ 3D SCENE ROOM ★★★
      </h2>
      <p
        style={{
          color: "#00ff00",
          textAlign: "center",
          fontSize: "0.9rem",
          margin: "0 0 12px 0",
          fontFamily: "monospace",
        }}
      >
        {version === "astra"
          ? "Astra · 拖动旋转 · 滚轮缩放 · 点击画布后 WASD 漫游 · 空格上升 / Ctrl 下降 · Home 复位"
          : scene === "terraria-tower"
          ? "泰拉瑞亚 14 层 3D 敞开剖面 NPC 高塔（家具与 NPC 复刻 · 鼠标拖拽旋转 / WASD+QE 上下巡览）"
          : scene === "vaporwave-city"
            ? "蒸汽波 3D 梦幻海滨都市（pppopipupu 仮想五十音 · 鼠标拖拽旋转 / WASD 漫游）"
          : scene === "neon-town"
            ? "建筑消隐线宏伟中世纪城镇（Gemini 4 Neon版 · 鼠标拖拽旋转 / WASD 漫游）"
            : scene === "neon-villa"
              ? "西幻 DND 深林三层剖面大别墅（Gemini 4 Neon版 · 鼠标拖拽旋转 / WASD 漫游）"
              : version === "remaster"
                ? "低多边形林间小屋 / 建筑墨线中世纪村庄（Gemini 4 Hydrogen Remaster版）"
                : "温馨低多边形卧室 / 黑白线条中世纪村庄（V4 Flash GA版（过去的回忆））"}
      </p>

      {/* Version Selector Tabs */}
      <div
        role="tablist"
        aria-label="3D场景版本选择"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          justifyContent: "center",
          margin: "0 0 10px 0",
        }}
      >
        <button
          role="tab"
          aria-selected={!isNeonScene && version === "remaster"}
          style={!isNeonScene && version === "remaster" ? VERSION_BTN_ACTIVE : VERSION_BTN_BASE}
          onClick={() => handleVersionChange("remaster")}
        >
          ★ Gemini 4 Hydrogen Remaster版
        </button>
        <button
          role="tab"
          aria-selected={!isNeonScene && version === "legacy"}
          style={!isNeonScene && version === "legacy" ? VERSION_BTN_ACTIVE : VERSION_BTN_BASE}
          onClick={() => handleVersionChange("legacy")}
        >
          V4 Flash GA版（过去的回忆）
        </button>
        <button
          role="tab"
          aria-selected={version === "astra"}
          style={version === "astra" ? VERSION_BTN_ACTIVE : VERSION_BTN_BASE}
          onClick={() => handleVersionChange("astra")}
        >
          来源不明的GPT 6.3 Astra制作
        </button>
      </div>

      {/* Scene Selector Tabs */}
      <div
        role="tablist"
        aria-label="3D场景切换"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          justifyContent: "center",
          margin: "0 0 14px 0",
        }}
      >
        {version === "astra" ? astraScenes.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={astra === id}
            style={astra === id ? BTN_ACTIVE : BTN_BASE}
            onClick={() => setAstra(id)}
          >
            {label}
          </button>
        )) : (
          <>
            <button
              role="tab"
              aria-selected={scene === "cottage"}
              style={scene === "cottage" ? BTN_ACTIVE : BTN_BASE}
              onClick={() => setScene("cottage")}
            >
              {version === "remaster" ? "低多边形小屋 (Remaster)" : "温馨卧室 (旧版)"}
            </button>
            <button
              role="tab"
              aria-selected={scene === "village"}
              style={scene === "village" ? BTN_ACTIVE : BTN_BASE}
              onClick={() => setScene("village")}
            >
              {version === "remaster" ? "线条村庄 (Remaster)" : "线条村庄 (旧版)"}
            </button>
            <button
              role="tab"
              aria-selected={scene === "neon-town"}
              style={scene === "neon-town" ? BTN_ACTIVE : BTN_BASE}
              onClick={() => setScene("neon-town")}
            >
              线条宏伟中世纪城镇（Gemini 4 Neon版）
            </button>
            <button
              role="tab"
              aria-selected={scene === "neon-villa"}
              style={scene === "neon-villa" ? BTN_ACTIVE : BTN_BASE}
              onClick={() => setScene("neon-villa")}
            >
              低多边形温馨小屋（Gemini 4 Neon版）
            </button>
            <button
              role="tab"
              aria-selected={scene === "vaporwave-city"}
              className={`vaporwave-switch-btn${scene === "vaporwave-city" ? " vaporwave-switch-btn--active" : ""}`}
              onClick={() => setScene("vaporwave-city")}
            >
              蒸汽波 3D 都市 (VAPORWAVE)
            </button>
            <button
              role="tab"
              aria-selected={scene === "terraria-tower"}
              className={`terraria-switch-btn${scene === "terraria-tower" ? " terraria-switch-btn--active" : ""}`}
              onClick={() => setScene("terraria-tower")}
            >
              泰拉瑞亚 3D 高塔 (TERRARIA)
            </button>
          </>
        )}
      </div>

      {mounted ? (
        version === "astra" ? (
          <AstraScene scene={astra} frameloop={frameloop} />
        ) : scene === "terraria-tower" ? (
          <TerrariaTowerScene frameloop={frameloop} />
        ) : scene === "vaporwave-city" ? (
          <VaporwaveCityScene frameloop={frameloop} />
        ) : scene === "neon-town" ? (
          <NeonMedievalTownScene frameloop={frameloop} />
        ) : scene === "neon-villa" ? (
          <NeonFantasyVillaScene frameloop={frameloop} />
        ) : version === "remaster" ? (
          scene === "cottage" ? (
            <RemasteredCottageScene frameloop={frameloop} />
          ) : (
            <RemasteredLineVillageScene frameloop={frameloop} />
          )
        ) : scene === "cottage" ? (
          <CozyRoomScene frameloop={frameloop} />
        ) : (
          <LineArtScene frameloop={frameloop} />
        )
      ) : (
        <div
          style={{
            width: "100%",
            height: "700px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0a0a1a",
            color: "#ffff00",
            fontFamily: "monospace",
            fontSize: "1.1rem",
            gap: "12px",
          }}
        >
          <span className="blink-text">⚠ SCROLL DOWN TO LOAD 3D SCENE ⚠</span>
          <span style={{ color: "#00ffff", fontSize: "0.85rem" }}>↓ ↓ ↓ ↓ ↓ ↓</span>
        </div>
      )}
    </div>
  );
}
