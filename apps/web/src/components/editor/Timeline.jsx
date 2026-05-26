"use client";
import { useState, useRef, useCallback } from "react";
import useEditorStore from "@/store/useEditorStore";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ZoomIn,
  ZoomOut,
  Layers,
  Mic,
  Subtitles,
  Music,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  GripVertical,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Plus,
} from "lucide-react";

const TRACK_CONFIGS = [
  {
    id: "video",
    label: "Video",
    icon: Layers,
    color: "#8B5CF6",
    trackBg: "rgba(139,92,246,0.12)",
    itemBg: "rgba(139,92,246,0.25)",
    borderColor: "rgba(139,92,246,0.4)",
  },
  {
    id: "audio",
    label: "Lồng Tiếng",
    icon: Mic,
    color: "#10B981",
    trackBg: "rgba(16,185,129,0.08)",
    itemBg: "rgba(16,185,129,0.2)",
    borderColor: "rgba(16,185,129,0.4)",
  },
  {
    id: "subtitle",
    label: "Phụ Đề",
    icon: Subtitles,
    color: "#06B6D4",
    trackBg: "rgba(6,182,212,0.08)",
    itemBg: "rgba(6,182,212,0.2)",
    borderColor: "rgba(6,182,212,0.4)",
  },
  {
    id: "music",
    label: "Nhạc Nền",
    icon: Music,
    color: "#F59E0B",
    trackBg: "rgba(245,158,11,0.08)",
    itemBg: "rgba(245,158,11,0.15)",
    borderColor: "rgba(245,158,11,0.3)",
  },
];

const PIXELS_PER_SECOND = 55;
const TRACK_HEIGHT = 24;
const LABEL_WIDTH = 115;

function TrackLabel({ track, locked, visible, onToggleLock, onToggleVisible }) {
  const Icon = track.icon;
  return (
    <div
      style={{
        width: LABEL_WIDTH,
        flexShrink: 0,
        height: TRACK_HEIGHT + 6,
        display: "flex",
        alignItems: "center",
        padding: "0 8px",
        gap: 6,
        borderRight: "1px solid rgba(255,255,255,0.04)",
        background: "rgba(11,11,15,0.8)",
      }}
    >
      <Icon size={12} color={track.color} />
      <span
        style={{ fontSize: 10, fontWeight: 600, color: "#8B8B9E", flex: 1 }}
      >
        {track.label}
      </span>
      <div style={{ display: "flex", gap: 3 }}>
        <button
          onClick={onToggleLock}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            opacity: locked ? 1 : 0.4,
            padding: 1,
          }}
        >
          {locked ? (
            <Lock size={9} color="#F59E0B" />
          ) : (
            <Unlock size={9} color="#8B8B9E" />
          )}
        </button>
        <button
          onClick={onToggleVisible}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            opacity: visible ? 1 : 0.4,
            padding: 1,
          }}
        >
          {visible ? (
            <Eye size={9} color="#8B8B9E" />
          ) : (
            <EyeOff size={9} color="#8B8B9E" />
          )}
        </button>
      </div>
    </div>
  );
}

function SceneBlock({
  scene,
  trackId,
  zoom,
  isSelected,
  onSelect,
}) {
  const width = scene.duration * PIXELS_PER_SECOND * zoom;
  const track = TRACK_CONFIGS.find((t) => t.id === trackId);

  const hasContent =
    trackId === "video"
      ? !!scene.videoUrl
      : trackId === "audio"
        ? !!scene.audioUrl
        : trackId === "subtitle"
          ? scene.subtitles?.length > 0
          : false;

  return (
    <div
      onClick={onSelect}
      style={{
        position: "absolute",
        height: TRACK_HEIGHT - 4,
        width: Math.max(width - 4, 20),
        borderRadius: 6,
        background: hasContent ? track.itemBg : "rgba(255,255,255,0.04)",
        border: `1px solid ${isSelected ? track.color : hasContent ? track.borderColor : "rgba(255,255,255,0.08)"}`,
        cursor: "grab",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: "0 6px",
        transition: "border-color 0.15s, box-shadow 0.15s",
        boxShadow: isSelected
          ? `0 0 0 1px ${track.color}, 0 0 12px ${track.color}40`
          : "none",
        userSelect: "none",
      }}
    >
      {/* Waveform simulation for audio */}
      {trackId === "audio" && hasContent && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flex: 1,
            height: "100%",
            padding: "6px 0",
          }}
        >
          {Array.from({ length: Math.floor(width / 4) }, (_, i) => (
            <div
              key={i}
              style={{
                flex: "0 0 2px",
                borderRadius: 1,
                background: track.color,
                height: `${20 + Math.sin(i * 0.8) * 50 + Math.random() * 30}%`,
                opacity: 0.6,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtitle bars */}
      {trackId === "subtitle" &&
        hasContent &&
        scene.subtitles?.map((sub, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              height: "60%",
              top: "20%",
              left: `${(sub.start / scene.duration) * 100}%`,
              width: `${((sub.end - sub.start) / scene.duration) * 100}%`,
              background: track.color,
              opacity: 0.4,
              borderRadius: 2,
            }}
          />
        ))}

      {/* Label */}
      {trackId === "video" && (
        <span
          style={{
            fontSize: 9,
            fontWeight: 600,
            color: hasContent ? track.color : "#4B4B5E",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            position: "relative",
            zIndex: 1,
          }}
        >
          S{scene.sceneNumber}
          {!hasContent && " • Trống"}
        </span>
      )}

      {/* Drag handle */}
      <div
        style={{
          position: "absolute",
          right: 2,
          top: "50%",
          transform: "translateY(-50%)",
          opacity: 0.3,
        }}
      >
        <GripVertical size={10} color={track.color} />
      </div>
    </div>
  );
}

function SortableSceneBlock({ scene, trackId, zoom, isSelected, onSelect, offset }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: scene.id });
  const left = offset * PIXELS_PER_SECOND * zoom + 2;
  const style = {
    position: "absolute",
    left: left,
    top: 5,
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 100 : 1,
    cursor: "grab",
  };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <SceneBlock
        scene={scene}
        trackId={trackId}
        zoom={zoom}
        isSelected={isSelected}
        onSelect={onSelect}
      />
    </div>
  );
}

function TimeRuler({ totalDuration, zoom }) {
  const ticks = [];
  const totalWidth = totalDuration * PIXELS_PER_SECOND * zoom;
  const tickInterval = zoom < 0.8 ? 5 : zoom < 1.5 ? 2 : 1;

  for (let i = 0; i <= Math.ceil(totalDuration); i += tickInterval) {
    ticks.push(i);
  }

  return (
    <div
      style={{
        height: 20,
        position: "relative",
        background: "rgba(11,11,15,0.9)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        minWidth: totalWidth,
      }}
    >
      {ticks.map((t) => (
        <div
          key={t}
          style={{
            position: "absolute",
            left: t * PIXELS_PER_SECOND * zoom,
            top: 0,
            height: "100%",
            borderLeft: "1px solid rgba(255,255,255,0.08)",
            paddingLeft: 3,
            display: "flex",
            alignItems: "flex-end",
            paddingBottom: 2,
          }}
        >
          <span style={{ fontSize: 9, color: "#4B4B5E", fontWeight: 500 }}>
            {t}s
          </span>
        </div>
      ))}
    </div>
  );
}

function PlayheadLine({ currentTime, zoom, totalDuration }) {
  const left = currentTime * PIXELS_PER_SECOND * zoom;
  const totalWidth = totalDuration * PIXELS_PER_SECOND * zoom;

  if (left > totalWidth) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: left,
        width: 1,
        background: "rgba(139,92,246,0.9)",
        zIndex: 10,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          transform: "translateX(-50%)",
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: "#8B5CF6",
          boxShadow: "0 0 8px rgba(139,92,246,0.8)",
        }}
      />
    </div>
  );
}

export default function Timeline() {
  const {
    scenes,
    selectedSceneId,
    setSelectedScene,
    currentPlaybackTime,
    isPlaying,
    setIsPlaying,
    timelineZoom,
    setTimelineZoom,
    reorderScenes,
  } = useEditorStore();

  const [trackState, setTrackState] = useState({
    video: { locked: false, visible: true },
    audio: { locked: false, visible: true },
    subtitle: { locked: false, visible: true },
    music: { locked: false, visible: true },
  });

  const scrollRef = useRef(null);
  const totalDuration = scenes.reduce((a, s) => a + s.duration, 0);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = scenes.findIndex((s) => s.id === active.id);
      const newIndex = scenes.findIndex((s) => s.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderScenes(oldIndex, newIndex);
      }
    }
  };

  const toggleTrackProp = (trackId, prop) => {
    setTrackState((prev) => ({
      ...prev,
      [trackId]: { ...prev[trackId], [prop]: !prev[trackId][prop] },
    }));
  };

  // Calculate scene offsets
  const getSceneOffset = (index) => {
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += scenes[i].duration;
    }
    return offset;
  };

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#0D0D13",
      }}
    >
      {/* Timeline Header */}
      <div
        style={{
          height: 36,
          display: "flex",
          alignItems: "center",
          padding: "0 12px",
          gap: 10,
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          background: "rgba(11,11,15,0.8)",
          flexShrink: 0,
        }}
      >
        {/* Play/Pause */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          style={{
            width: 26,
            height: 26,
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            background: isPlaying
              ? "rgba(16,185,129,0.15)"
              : "rgba(139,92,246,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.15s",
          }}
        >
          {isPlaying ? (
            <Pause size={11} color="#10B981" fill="#10B981" />
          ) : (
            <Play size={11} color="#8B5CF6" fill="#8B5CF6" />
          )}
        </button>

        {/* Time display */}
        <span
          style={{
            fontSize: 11,
            color: "#8B5CF6",
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            minWidth: 52,
          }}
        >
          {String(Math.floor(currentPlaybackTime / 60)).padStart(2, "0")}:
          {String(Math.floor(currentPlaybackTime % 60)).padStart(2, "0")}
        </span>
        <span style={{ fontSize: 11, color: "#4B4B5E" }}>
          / {String(Math.floor(totalDuration / 60)).padStart(2, "0")}:
          {String(Math.floor(totalDuration % 60)).padStart(2, "0")}
        </span>

        <div style={{ flex: 1 }} />

        {/* Zoom */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 10, color: "#8B8B9E" }}>Zoom</span>
          <button
            onClick={() => setTimelineZoom(timelineZoom - 0.25)}
            style={{
              width: 22,
              height: 22,
              borderRadius: 5,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8B8B9E",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            −
          </button>
          <span
            style={{
              fontSize: 10,
              color: "#8B5CF6",
              fontWeight: 700,
              minWidth: 32,
              textAlign: "center",
            }}
          >
            {Math.round(timelineZoom * 100)}%
          </span>
          <button
            onClick={() => setTimelineZoom(timelineZoom + 0.25)}
            style={{
              width: 22,
              height: 22,
              borderRadius: 5,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8B8B9E",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            +
          </button>
        </div>

        {/* Scene count */}
        <div
          style={{
            padding: "3px 8px",
            borderRadius: 5,
            background: "rgba(139,92,246,0.1)",
            border: "1px solid rgba(139,92,246,0.2)",
            fontSize: 10,
            color: "#8B5CF6",
            fontWeight: 600,
          }}
        >
          {scenes.length} cảnh · {totalDuration}s tổng
        </div>
      </div>

      {/* Tracks */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex" }}>
        {/* Track Labels */}
        <div
          style={{
            width: LABEL_WIDTH,
            flexShrink: 0,
            borderRight: "1px solid rgba(255,255,255,0.04)",
            background: "rgba(11,11,15,0.9)",
          }}
        >
          {/* Ruler placeholder */}
          <div
            style={{
              height: 20,
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}
          />
          {TRACK_CONFIGS.map((track) => (
            <TrackLabel
              key={track.id}
              track={track}
              locked={trackState[track.id].locked}
              visible={trackState[track.id].visible}
              onToggleLock={() => toggleTrackProp(track.id, "locked")}
              onToggleVisible={() => toggleTrackProp(track.id, "visible")}
            />
          ))}
        </div>

        {/* Scrollable Track Area */}
        <div
          ref={scrollRef}
          style={{
            flex: 1,
            overflowX: "auto",
            overflowY: "hidden",
            position: "relative",
          }}
        >
          {/* Time Ruler */}
          <TimeRuler totalDuration={totalDuration} zoom={timelineZoom} />

          {/* Tracks */}
          {TRACK_CONFIGS.map(
            (track) =>
              trackState[track.id].visible && (
                <div
                  key={track.id}
                  style={{
                    height: TRACK_HEIGHT + 6,
                    minWidth:
                      totalDuration * PIXELS_PER_SECOND * timelineZoom + 100,
                    background: track.trackBg,
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {/* Grid lines */}
                  {Array.from(
                    { length: Math.ceil(totalDuration) + 1 },
                    (_, i) => (
                      <div
                        key={i}
                        style={{
                          position: "absolute",
                          left: i * PIXELS_PER_SECOND * timelineZoom,
                          top: 0,
                          bottom: 0,
                          width: 1,
                          background: "rgba(255,255,255,0.03)",
                        }}
                      />
                    ),
                  )}

                  {/* Scene blocks */}
                  {track.id === "video" ? (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext items={scenes.map((s) => s.id)} strategy={horizontalListSortingStrategy}>
                        {scenes.map((scene, index) => {
                          const offset = getSceneOffset(index);
                          return (
                            <SortableSceneBlock
                              key={scene.id}
                              scene={scene}
                              trackId={track.id}
                              zoom={timelineZoom}
                              isSelected={selectedSceneId === scene.id}
                              onSelect={() => setSelectedScene(scene.id)}
                              offset={offset}
                            />
                          );
                        })}
                      </SortableContext>
                    </DndContext>
                  ) : (
                    scenes.map((scene, index) => {
                      const offset = getSceneOffset(index);
                      return (
                        <div
                          key={scene.id}
                          style={{
                            position: "absolute",
                            left: offset * PIXELS_PER_SECOND * timelineZoom + 2,
                            top: 5,
                          }}
                        >
                          <SceneBlock
                            scene={scene}
                            trackId={track.id}
                            zoom={timelineZoom}
                            isSelected={selectedSceneId === scene.id}
                            onSelect={() => setSelectedScene(scene.id)}
                          />
                        </div>
                      );
                    })
                  )}

                  {/* Music track has a single full-width block */}
                  {track.id === "music" && (
                    <div
                      style={{
                        position: "absolute",
                        left: 2,
                        top: 5,
                        height: TRACK_HEIGHT - 4,
                        width:
                          totalDuration * PIXELS_PER_SECOND * timelineZoom - 4,
                        borderRadius: 6,
                        background: "rgba(245,158,11,0.08)",
                        border: "1px dashed rgba(245,158,11,0.2)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                      }}
                    >
                      <Music size={11} color="rgba(245,158,11,0.4)" />
                      <span
                        style={{ fontSize: 10, color: "rgba(245,158,11,0.4)" }}
                      >
                        Thả nhạc nền vào đây
                      </span>
                    </div>
                  )}

                  {/* Playhead */}
                  <PlayheadLine
                    currentTime={currentPlaybackTime}
                    zoom={timelineZoom}
                    totalDuration={totalDuration}
                  />
                </div>
              ),
          )}
        </div>
      </div>
    </div>
  );
}
