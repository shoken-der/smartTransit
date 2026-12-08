import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// 60 smooth keyframes across the sequence
const TOTAL_SAMPLES = 60;
const MAX_FRAME_INDEX = 238;

const FrameScrollHero = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const imagesRef = useRef([]);
  const currentSampleObj = useRef({ index: 0 });

  const getActualFrameNum = (sampleIdx) => {
    return Math.min(
      MAX_FRAME_INDEX,
      Math.max(1, Math.round(1 + (sampleIdx / (TOTAL_SAMPLES - 1)) * (MAX_FRAME_INDEX - 1)))
    );
  };

  const getFrameUrl = (frameNum) => {
    const pad = String(frameNum).padStart(6, '0');
    return `/frames/frame_${pad}.jpg`;
  };

  useEffect(() => {
    let isCancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');

    canvas.width = 1280;
    canvas.height = 720;

    let loadedCount = 0;
    const images = [];

    const renderSample = (sampleIdx) => {
      const img = images[sampleIdx];
      if (!img || !img.complete) return;

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    for (let i = 0; i < TOTAL_SAMPLES; i++) {
      const frameNum = getActualFrameNum(i);
      const img = new Image();
      img.src = getFrameUrl(frameNum);
      img.onload = () => {
        if (isCancelled) return;
        loadedCount++;
        const pct = Math.floor((loadedCount / TOTAL_SAMPLES) * 100);
        setLoadProgress(pct);

        if (i === 0) {
          renderSample(0);
        }

        if (loadedCount === TOTAL_SAMPLES) {
          setIsLoaded(true);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === TOTAL_SAMPLES) setIsLoaded(true);
      };
      images.push(img);
    }

    imagesRef.current = images;

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.5,
      onUpdate: (self) => {
        const sampleIdx = Math.min(
          TOTAL_SAMPLES - 1,
          Math.max(0, Math.floor(self.progress * (TOTAL_SAMPLES - 1)))
        );

        if (sampleIdx !== currentSampleObj.current.index) {
          currentSampleObj.current.index = sampleIdx;
          renderSample(sampleIdx);
        }
      }
    });

    return () => {
      isCancelled = true;
      trigger.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100vh',
        position: 'relative',
        background: '#070B14',
        overflow: 'hidden',
        color: '#FFFFFF'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 1,
          opacity: 0.95
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to right, transparent 0%, transparent 45%, rgba(7, 11, 20, 0.45) 65%, rgba(7, 11, 20, 0.92) 85%, #070B14 100%)',
          pointerEvents: 'none',
          zIndex: 2
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '340px',
          background: 'linear-gradient(to bottom, transparent 0%, rgba(7, 11, 20, 0.25) 30%, rgba(7, 11, 20, 0.75) 65%, rgba(7, 11, 20, 0.96) 88%, #070B14 100%)',
          pointerEvents: 'none',
          zIndex: 3
        }}
      />

      {!isLoaded && (
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 28,
            zIndex: 10,
            background: 'rgba(12, 18, 34, 0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '8px 18px',
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.813rem',
            color: '#94A3B8'
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              border: '2px solid rgba(255,255,255,0.2)',
              borderTopColor: '#06B6D4',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }}
          />
          <span>Loading: {loadProgress}%</span>
        </div>
      )}

      {/* Right-hand simple, clear message */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          right: '4%',
          transform: 'translateY(-50%)',
          maxWidth: '480px',
          width: '88%',
          zIndex: 4,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          textAlign: 'left'
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(2.4rem, 4.2vw, 3.6rem)',
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            margin: 0,
            textShadow: '0 4px 30px rgba(0, 0, 0, 0.9)'
          }}
        >
          Track Every Beat of Connected <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #FFFFFF 20%, #38BDF8 65%, #2563EB 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: 'none'
            }}
          >
            City Buses.
          </span>
        </h1>

        <p
          style={{
            fontSize: '1.05rem',
            color: '#94A3B8',
            lineHeight: 1.6,
            margin: 0,
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)'
          }}
        >
          See exact bus locations live on the map, check arrival times, and travel without waiting.
        </p>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default FrameScrollHero;
