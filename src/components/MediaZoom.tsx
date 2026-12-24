"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import styles from "./MediaZoom.module.css";

export function MediaZoom({ src, label, video = false, children }: {
  src: string;
  label: string;
  video?: boolean;
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);

  return (
    <>
      <button className={children ? styles.image : styles.expand} aria-label={"Enlarge " + label}
        onClick={() => {
          dialog.current?.showModal();
          if (player.current) {
            player.current.src = src;
            player.current.play().catch(() => {});
          }
        }}>
        {children}
        <span><Maximize2 size={17} /></span>
      </button>
      <dialog ref={dialog} className={styles.viewer} aria-label={label}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onClose={() => {
          player.current?.removeAttribute("src");
          player.current?.load();
        }}>
        <button aria-label="Close enlarged view" onClick={() => dialog.current?.close()}><X /></button>
        {video
          ? <video controls muted loop playsInline ref={player} />
          : <Image src={src} alt={label} fill unoptimized onClick={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}
