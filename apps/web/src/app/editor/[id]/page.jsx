"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import useEditorStore from "@/store/useEditorStore";
import LeftPanel from "@/components/editor/LeftPanel";
import CenterCanvas from "@/components/editor/CenterCanvas";
import RightPanel from "@/components/editor/RightPanel";
import Timeline from "@/components/editor/Timeline";
import EditorHeader from "@/components/editor/EditorHeader";
import { Sparkles } from "lucide-react";

export default function EditorPage({ params }) {
  const { id } = params;
  const { setProject, setScenes, setCharacters } = useEditorStore();
  const [leftWidth, setLeftWidth] = useState(248);
  const [rightWidth, setRightWidth] = useState(262);
  const [timelineHeight, setTimelineHeight] = useState(185);

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined") {
        if (window.innerHeight < 800) {
          setTimelineHeight(200);
        } else {
          setTimelineHeight(240);
        }
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${id}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!id && !isNaN(parseInt(id)),
  });

  useEffect(() => {
    if (data?.project) {
      setProject(data.project);
      if (data.scenes?.length > 0) {
        setScenes(
          data.scenes.map((s) => ({
            id: String(s.id),
            sceneNumber: s.scene_number,
            script: s.script || "",
            videoPrompt: s.video_prompt || "",
            videoUrl: s.video_url,
            audioUrl: s.audio_url,
            subtitles: s.subtitles || [],
            duration: s.duration_seconds || 5,
            status: s.status || "pending",
            cameraMovement: s.camera_movement || "static",
            shotType: s.shot_type || "medium",
            isGenerating: false,
            generationStep: null,
            characterId: s.character_id ? String(s.character_id) : null,
          })),
        );
      }
      if (data.characters?.length > 0) {
        setCharacters(
          data.characters.map((c) => ({
            id: String(c.id),
            name: c.name,
            gender: c.gender,
            ageRange: c.age_range,
            description: c.description || "",
            referenceImageUrl: c.reference_image_url,
            promptModifiers: c.prompt_modifiers || "",
            characterSheet: c.character_sheet || {},
          })),
        );
      }
    }
  }, [data]);

  if (isLoading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0B0B0F",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={20} color="white" />
        </div>
        <div style={{ color: "#8B8B9E", fontSize: 13 }}>Đang tải dự án...</div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#0B0B0F",
        overflow: "hidden",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Header */}
      <EditorHeader projectId={id} />

      {/* Main Layout */}
      <div
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        {/* Left Panel */}
        <div
          style={{
            width: leftWidth,
            flexShrink: 0,
            borderRight: "1px solid rgba(255,255,255,0.05)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <LeftPanel projectId={id} />
        </div>

        {/* Center Canvas */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            minWidth: 0,
          }}
        >
          <CenterCanvas />
        </div>

        {/* Right Panel */}
        <div
          style={{
            width: rightWidth,
            flexShrink: 0,
            borderLeft: "1px solid rgba(255,255,255,0.05)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <RightPanel projectId={id} />
        </div>
      </div>

      {/* Bottom Timeline */}
      <div
        style={{
          height: timelineHeight,
          borderTop: "1px solid rgba(255,255,255,0.06)",
          background: "#0D0D13",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        <Timeline />
      </div>
    </div>
  );
}
