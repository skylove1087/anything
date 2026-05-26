"use client";
import { useEffect, useState } from "react";
import { Loader } from "lucide-react";
import useEditorStore from "@/store/useEditorStore";

export default function AutoSave({ projectId }) {
  const { scenes, projectName, isDirty, setIsDirty } = useEditorStore();
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const saveFn = async () => {
      if (!isDirty || isSaving) return;
      setIsSaving(true);

      try {
        // 1. Save project name
        await fetch(`/api/projects/${projectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: projectName }),
        });

        // 2. Save each scene that is persisted in DB (numeric ID)
        for (const scene of scenes) {
          const sceneId = parseInt(scene.id);
          if (!isNaN(sceneId)) {
            await fetch(`/api/scenes/${sceneId}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                script: scene.script,
                videoPrompt: scene.videoPrompt,
                duration: scene.duration,
                cameraMovement: scene.cameraMovement,
                shotType: scene.shotType,
              }),
            });
          }
        }

        setLastSaved(new Date());
        setIsDirty(false);
      } catch (err) {
        console.error("Auto-save failed:", err);
      } finally {
        setIsSaving(false);
      }
    };

    // Auto save every 30 seconds
    const interval = setInterval(saveFn, 30000);

    // Also trigger save immediately if dirty when component unmounts or before unload
    return () => {
      clearInterval(interval);
    };
  }, [isDirty, isSaving, projectId, projectName, scenes, setIsDirty]);

  if (isSaving) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#8B8B9E" }}>
        <Loader size={10} style={{ animation: "spin-slow 1s linear infinite" }} />
        <span>Đang tự động lưu...</span>
      </div>
    );
  }

  if (lastSaved) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#10B981" }}>
        <span>Đã lưu lúc {lastSaved.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
      </div>
    );
  }

  return null;
}
