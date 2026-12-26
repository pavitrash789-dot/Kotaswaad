import React, { useEffect, useRef, useState } from "react";

/*
 * Lumina Interactive Slider — adapted for Kota Swaad
 * Featuring WebGL glass-refraction transitions when supported,
 * with an instant-loading, high-performance CSS fallback that never leaves
 * the hero section blank or broken.
 */

const SLIDE_MEDIA = [
  { local: "/slides/1.jpg", media: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80" },
  { local: "/slides/2.jpg", media: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80" },
  { local: "/slides/3.jpg", media: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=1600&q=80" },
  { local: "/slides/4.jpg", media: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1600&q=80" },
  { local: "/slides/5.jpg", media: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1600&q=80" },
  { local: "/slides/6.jpg", media: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1600&q=80" },
];

const SLIDES = [
  {
    title: "Street-Side Fresh",
    badge: "🔥 Fried Fresh Every Morning",
    description: "Kota's legendary Hing & Pyaz Kachoris fried crisp in pure oil, straight from the kadhai to your home.",
  },
  {
    title: "Namkeen of the Lanes",
    badge: "🥨 Authentic Kota Spices",
    description: "Crispy Ratlami Sev, Laung Sev, and Kota Dalmoth packed straight from Rampura and Gumanpura counters.",
  },
  {
    title: "Sweets Worth the Trip",
    badge: "🍯 Desi Ghee Confections",
    description: "Mawa Kachori, Ghewar, and Kaju Katli — vacuum-sealed to reach any city in India fresh and intact.",
  },
  {
    title: "Nineteen Shops, One Cart",
    badge: "⭐ 19 Historic Counters",
    description: "Every iconic sweet and snack counter around Kota, gathered into a single order with unified delivery.",
  },
  {
    title: "City in 45 Minutes",
    badge: "⚡ Fast Dispatch",
    description: "Packed straight from the frying counter and dispatched without sitting in warehouses.",
  },
  {
    title: "India in a Parcel",
    badge: "📦 Pan-India Courier (2–5 Days)",
    description: "Specialized food-grade vacuum packaging ensures your namkeen and sweets arrive perfectly crisp.",
  },
].map((slide, i) => ({ ...slide, ...SLIDE_MEDIA[i] }));

export default function LuminaSlider() {
  const rootRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [webglActive, setWebglActive] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup = [];

    const loadScript = (src, globalName) =>
      new Promise((resolve, reject) => {
        if (window[globalName]) { resolve(); return; }
        if (document.querySelector(`script[src="${src}"]`)) {
          const check = setInterval(() => {
            if (window[globalName]) { clearInterval(check); resolve(); }
          }, 50);
          setTimeout(() => { clearInterval(check); reject(new Error(`Timeout waiting for ${globalName}`)); }, 8000);
          return;
        }
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => setTimeout(resolve, 60);
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
      });

    const initApplication = () => {
      const gsap = window.gsap;
      const THREE = window.THREE;
      const root = rootRef.current;
      if (!root || !gsap || !THREE) return;

      const canvas = root.querySelector(".webgl-canvas");
      if (!canvas) return;

      const AUTO_SLIDE_MS = 6000;
      const TRANSITION_S = 2.2;
      const PROGRESS_TICK_MS = 50;

      let currentSlideIndex = 0;
      let isTransitioning = false;
      let shaderMaterial = null;
      let renderer = null;
      let slideTextures = [];
      let sliderEnabled = false;
      let progressAnimation = null;
      let autoSlideTimer = null;

      const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
      const fragmentShader = `
        uniform sampler2D uTexture1, uTexture2;
        uniform float uProgress;
        uniform vec2 uResolution, uTexture1Size, uTexture2Size;
        uniform float uGlobalIntensity, uSpeedMultiplier, uDistortionStrength;
        uniform float uGlassRefractionStrength, uGlassChromaticAberration, uGlassBubbleClarity, uGlassEdgeGlow, uGlassLiquidFlow;
        varying vec2 vUv;

        vec2 getCoverUV(vec2 uv, vec2 textureSize) {
          vec2 s = uResolution / textureSize;
          float scale = max(s.x, s.y);
          vec2 scaledSize = textureSize * scale;
          vec2 offset = (uResolution - scaledSize) * 0.5;
          return (uv * uResolution - offset) / scaledSize;
        }

        void main() {
          float time = uProgress * 5.0 * uSpeedMultiplier;
          vec2 uv1 = getCoverUV(vUv, uTexture1Size);
          vec2 uv2 = getCoverUV(vUv, uTexture2Size);
          float maxR = length(uResolution) * 0.85;
          float br = uProgress * maxR;
          vec2 p = vUv * uResolution;
          vec2 c = uResolution * 0.5;
          float d = length(p - c);
          float nd = d / max(br, 0.001);
          float inside = smoothstep(br + 3.0, br - 3.0, d);

          vec4 img;
          if (inside > 0.0) {
            float ro = 0.08 * uGlassRefractionStrength * uDistortionStrength * uGlobalIntensity
                     * pow(smoothstep(0.3 * uGlassBubbleClarity, 1.0, nd), 1.5);
            vec2 dir = (d > 0.0) ? (p - c) / d : vec2(0.0);
            vec2 distUV = uv2 - dir * ro;
            distUV += vec2(sin(time + nd * 10.0), cos(time * 0.8 + nd * 8.0))
                    * 0.015 * uGlassLiquidFlow * uSpeedMultiplier * nd * inside;
            float ca = 0.02 * uGlassChromaticAberration * uGlobalIntensity * pow(smoothstep(0.3, 1.0, nd), 1.2);
            img = vec4(
              texture2D(uTexture2, distUV + dir * ca * 1.2).r,
              texture2D(uTexture2, distUV + dir * ca * 0.2).g,
              texture2D(uTexture2, distUV - dir * ca * 0.8).b,
              1.0
            );
            if (uGlassEdgeGlow > 0.0) {
              float rim = smoothstep(0.95, 1.0, nd) * (1.0 - smoothstep(1.0, 1.01, nd));
              img.rgb += rim * 0.08 * uGlassEdgeGlow * uGlobalIntensity;
            }
          } else {
            img = texture2D(uTexture2, uv2);
          }
          vec4 oldImg = texture2D(uTexture1, uv1);
          if (uProgress > 0.95) img = mix(img, texture2D(uTexture2, uv2), (uProgress - 0.95) / 0.05);
          gl_FragColor = mix(oldImg, img, inside);
        }
      `;

      const splitText = (text) =>
        text.split("").map((ch) => `<span style="display:inline-block;opacity:0;">${ch === " " ? "&nbsp;" : ch}</span>`).join("");

      const updateContent = (idx) => {
        setCurrentSlide(idx);
        const titleEl = root.querySelector("#mainTitle");
        const descEl = root.querySelector("#mainDesc");
        const badgeEl = root.querySelector("#mainBadge");
        if (badgeEl) badgeEl.textContent = SLIDES[idx].badge;
        if (!titleEl || !descEl) return;
        gsap.to(titleEl.children, { y: -16, opacity: 0, duration: 0.35, stagger: 0.015, ease: "power2.in" });
        gsap.to(descEl, { y: -8, opacity: 0, duration: 0.3, ease: "power2.in" });
        setTimeout(() => {
          if (disposed) return;
          titleEl.innerHTML = splitText(SLIDES[idx].title);
          descEl.textContent = SLIDES[idx].description;
          gsap.fromTo(titleEl.children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.02, ease: "power3.out" });
          gsap.fromTo(descEl, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", delay: 0.1 });
        }, 320);
      };

      const updateCounter = (idx) => {
        const numEl = root.querySelector("#slideNumber");
        if (numEl) numEl.textContent = `0${idx + 1}`;
      };

      const startProgressAnimation = (navItem) => {
        const fill = navItem.querySelector(".slide-progress-fill");
        if (!fill) return;
        let p = 0;
        fill.style.opacity = "1";
        const step = 100 / (AUTO_SLIDE_MS / PROGRESS_TICK_MS);
        progressAnimation = setInterval(() => {
          p += step;
          fill.style.width = `${Math.min(p, 100)}%`;
          if (p >= 100) clearInterval(progressAnimation);
        }, PROGRESS_TICK_MS);
      };

      const resetProgress = (navItem) => {
        if (!navItem) return;
        const fill = navItem.querySelector(".slide-progress-fill");
        if (!fill) return;
        clearInterval(progressAnimation);
        fill.style.transition = "opacity 0.3s ease";
        fill.style.opacity = "0";
        setTimeout(() => { fill.style.width = "0%"; }, 300);
      };

      const quickResetProgress = (idx) => {
        const nav = root.querySelector("#slidesNav");
        if (!nav) return;
        const items = nav.querySelectorAll(".slide-nav-item");
        if (items[idx]) {
          const fill = items[idx].querySelector(".slide-progress-fill");
          if (fill) {
            clearInterval(progressAnimation);
            fill.style.opacity = "0";
            fill.style.width = "0%";
          }
        }
      };

      const updateNavigationState = (newIndex) => {
        const nav = root.querySelector("#slidesNav");
        if (!nav) return;
        const items = nav.querySelectorAll(".slide-nav-item");
        items.forEach((it, idx) => {
          if (idx === newIndex) {
            it.classList.add("active");
            startProgressAnimation(it);
          } else {
            it.classList.remove("active");
            resetProgress(it);
          }
        });
      };

      const stopAutoSlideTimer = () => {
        if (autoSlideTimer) {
          clearTimeout(autoSlideTimer);
          autoSlideTimer = null;
        }
        clearInterval(progressAnimation);
      };

      const safeStartTimer = (delay = 0) => {
        stopAutoSlideTimer();
        autoSlideTimer = setTimeout(() => {
          if (!disposed && sliderEnabled && !isTransitioning) {
            const next = (currentSlideIndex + 1) % SLIDES.length;
            navigateToSlide(next);
          }
        }, AUTO_SLIDE_MS + delay);
      };

      const loadImageTexture = (src) =>
        new Promise((resolve, reject) => {
          const loader = new THREE.TextureLoader();
          loader.load(
            src,
            (t) => {
              t.minFilter = t.magFilter = THREE.LinearFilter;
              t.userData = { size: new THREE.Vector2(t.image.width || 1600, t.image.height || 1000) };
              resolve(t);
            },
            undefined,
            () => reject(new Error(`Failed to load texture ${src}`))
          );
        });

      const resolveMedia = async (slide) => {
        const found = await new Promise((res) => {
          const img = new Image();
          img.onload = () => res(true);
          img.onerror = () => res(false);
          img.src = slide.local;
        });
        return found ? slide.local : slide.media;
      };

      const navigateToSlide = (targetIndex) => {
        if (isTransitioning || targetIndex === currentSlideIndex) return;
        stopAutoSlideTimer();
        quickResetProgress(currentSlideIndex);

        const currentTexture = slideTextures[currentSlideIndex];
        const targetTexture = slideTextures[targetIndex];
        if (!currentTexture || !targetTexture || !shaderMaterial) {
          currentSlideIndex = targetIndex;
          updateContent(targetIndex);
          updateCounter(currentSlideIndex);
          updateNavigationState(currentSlideIndex);
          safeStartTimer();
          return;
        }

        isTransitioning = true;
        shaderMaterial.uniforms.uTexture1.value = currentTexture;
        shaderMaterial.uniforms.uTexture2.value = targetTexture;
        shaderMaterial.uniforms.uTexture1Size.value = currentTexture.userData.size;
        shaderMaterial.uniforms.uTexture2Size.value = targetTexture.userData.size;

        updateContent(targetIndex);
        currentSlideIndex = targetIndex;
        updateCounter(currentSlideIndex);
        updateNavigationState(currentSlideIndex);

        gsap.fromTo(
          shaderMaterial.uniforms.uProgress,
          { value: 0 },
          {
            value: 1,
            duration: TRANSITION_S,
            ease: "power2.inOut",
            onComplete: () => {
              shaderMaterial.uniforms.uProgress.value = 0;
              shaderMaterial.uniforms.uTexture1.value = targetTexture;
              shaderMaterial.uniforms.uTexture1Size.value = targetTexture.userData.size;
              isTransitioning = false;
              safeStartTimer(100);
            },
          }
        );
      };

      // ---- setup Three.js ----
      const initRenderer = async () => {
        try {
          const scene = new THREE.Scene();
          const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
          renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
          renderer.setSize(root.clientWidth || window.innerWidth, root.clientHeight || 560);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

          shaderMaterial = new THREE.ShaderMaterial({
            uniforms: {
              uTexture1: { value: null }, uTexture2: { value: null }, uProgress: { value: 0 },
              uResolution: { value: new THREE.Vector2(root.clientWidth || window.innerWidth, root.clientHeight || 560) },
              uTexture1Size: { value: new THREE.Vector2(1, 1) }, uTexture2Size: { value: new THREE.Vector2(1, 1) },
              uGlobalIntensity: { value: 1.0 }, uSpeedMultiplier: { value: 1.0 }, uDistortionStrength: { value: 1.0 },
              uGlassRefractionStrength: { value: 1.0 }, uGlassChromaticAberration: { value: 1.0 },
              uGlassBubbleClarity: { value: 1.0 }, uGlassEdgeGlow: { value: 1.0 }, uGlassLiquidFlow: { value: 1.0 },
            },
            vertexShader,
            fragmentShader,
          });
          scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shaderMaterial));

          for (const s of SLIDES) {
            try {
              const url = await resolveMedia(s);
              slideTextures.push(await loadImageTexture(url));
            } catch {
              // Texture fallback
            }
          }

          if (disposed || slideTextures.length < 2) return;

          shaderMaterial.uniforms.uTexture1.value = slideTextures[0];
          shaderMaterial.uniforms.uTexture2.value = slideTextures[1];
          shaderMaterial.uniforms.uTexture1Size.value = slideTextures[0].userData.size;
          shaderMaterial.uniforms.uTexture2Size.value = slideTextures[1].userData.size;
          sliderEnabled = true;
          setWebglActive(true);
          root.classList.add("loaded");
          safeStartTimer(400);

          const render = () => {
            if (disposed) return;
            requestAnimationFrame(render);
            renderer.render(scene, camera);
          };
          render();
        } catch (err) {
          console.warn("WebGL initialization skipped:", err);
        }
      };

      // ---- setup DOM navigation items ----
      const navEl = root.querySelector("#slidesNav");
      if (navEl) {
        navEl.innerHTML = "";
        SLIDES.forEach((s, idx) => {
          const item = document.createElement("div");
          item.className = `slide-nav-item${idx === 0 ? " active" : ""}`;
          item.innerHTML = `
            <div class="slide-progress-line"><div class="slide-progress-fill"></div></div>
            <div class="slide-nav-title">${s.title}</div>
          `;
          item.addEventListener("click", () => navigateToSlide(idx));
          navEl.appendChild(item);
        });
        startProgressAnimation(navEl.children[0]);
      }

      const tEl = root.querySelector("#mainTitle");
      const dEl = root.querySelector("#mainDesc");
      const bEl = root.querySelector("#mainBadge");
      if (tEl && dEl) {
        tEl.innerHTML = splitText(SLIDES[0].title);
        dEl.textContent = SLIDES[0].description;
        if (bEl) bEl.textContent = SLIDES[0].badge;
        gsap.fromTo(tEl.children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.02, ease: "power3.out", delay: 0.2 });
        gsap.fromTo(dEl, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.4 });
      }

      updateCounter(0);
      initRenderer();

      const onVisibility = () => {
        if (document.hidden) stopAutoSlideTimer();
        else if (!isTransitioning) safeStartTimer();
      };
      const onResize = () => {
        if (renderer && shaderMaterial && root) {
          renderer.setSize(root.clientWidth, root.clientHeight);
          shaderMaterial.uniforms.uResolution.value.set(root.clientWidth, root.clientHeight);
        }
      };
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("resize", onResize);

      cleanup = [
        () => document.removeEventListener("visibilitychange", onVisibility),
        () => window.removeEventListener("resize", onResize),
        () => stopAutoSlideTimer(),
      ];
    };

    // Load scripts or fallback
    (async () => {
      try {
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js", "gsap");
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "THREE");
        if (!disposed) initApplication();
      } catch (e) {
        // Fallback: automatic CSS slides timer
        const timer = setInterval(() => {
          if (!disposed) {
            setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
          }
        }, 5500);
        cleanup.push(() => clearInterval(timer));
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => fn());
    };
  }, []);

  const slide = SLIDES[currentSlide];

  return (
    <section
      ref={rootRef}
      className={`slider-wrapper lumina-root ${webglActive ? "loaded" : ""}`}
      style={{
        position: "relative",
        height: "82vh",
        minHeight: 520,
        maxHeight: 740,
        background: "#20090A",
        overflow: "hidden",
      }}
    >
      {/* CSS Image Fallback Background (always active so hero is never blank) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${slide.local}), url(${slide.media})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transition: "background-image 0.8s ease-in-out",
          filter: "brightness(0.85) contrast(1.05)",
        }}
      />

      {/* Atmospheric Royal Rajasthani Overlays */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(94, 26, 32, 0.82) 0%, rgba(35, 10, 12, 0.65) 50%, rgba(20, 5, 6, 0.92) 100%)",
          mixBlendMode: "multiply",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 80% 20%, rgba(201, 138, 30, 0.28) 0%, transparent 60%), linear-gradient(to top, rgba(20, 6, 8, 0.95) 0%, rgba(20, 6, 8, 0.3) 55%, rgba(20, 6, 8, 0.1) 100%)",
        }}
      />

      {/* WebGL Canvas */}
      <canvas
        className="webgl-canvas"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          zIndex: 1,
        }}
      />

      {/* Top slide counter */}
      <div style={{ position: "absolute", top: 24, left: 24, right: 24, zIndex: 4, display: "flex", justifyContent: "space-between", pointerEvents: "none" }}>
        <span className="slide-number" id="slideNumber" style={{ color: "#E8B84B", fontWeight: 700, fontSize: 13, letterSpacing: "0.2em" }}>
          0{currentSlide + 1}
        </span>
        <span className="slide-total" id="slideTotal" style={{ color: "rgba(255, 249, 236, 0.6)", fontWeight: 600, fontSize: 13, letterSpacing: "0.2em" }}>
          0{SLIDES.length}
        </span>
      </div>

      {/* Main Slide Content */}
      <div className="slide-content" style={{ position: "absolute", zIndex: 4, left: 0, right: 0, bottom: "16%", padding: "0 clamp(24px, 6vw, 90px)" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(94, 26, 32, 0.65)", backdropFilter: "blur(8px)", border: "1px solid rgba(232, 184, 75, 0.4)", borderRadius: 20, padding: "5px 14px", marginBottom: 16 }}>
          <span id="mainBadge" style={{ fontSize: 12.5, fontWeight: 700, color: "#E8B84B", letterSpacing: "0.04em" }}>
            {slide.badge}
          </span>
        </div>

        <h1 className="slide-title disp" id="mainTitle" style={{ margin: 0 }}>
          {slide.title}
        </h1>

        <p className="slide-description" id="mainDesc" style={{ margin: "14px 0 24px", maxWidth: 580 }}>
          {slide.description}
        </p>

        {/* CTA Buttons on Hero */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", pointerEvents: "auto" }}>
          <button
            onClick={() => {
              const el = document.getElementById("shops-section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            style={{
              background: "#E8B84B",
              color: "#2B1210",
              border: "none",
              borderRadius: 4,
              padding: "12px 24px",
              fontSize: 14.5,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 18px rgba(232, 184, 75, 0.35)",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              transition: "transform 0.18s ease, box-shadow 0.18s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            Explore 19 Famous Shops ↓
          </button>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "rgba(255, 249, 236, 0.9)", fontSize: 13, fontWeight: 600 }}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#4ADE80", boxShadow: "0 0 10px #4ADE80" }} />
            Kitchens frying fresh now
          </div>
        </div>
      </div>

      {/* Slide Navigation Tabs */}
      <nav className="slides-navigation" id="slidesNav" style={{ position: "absolute", zIndex: 4, right: "clamp(24px, 5vw, 80px)", bottom: 36, display: "flex", flexDirection: "column", gap: 12, cursor: "pointer" }}>
        {SLIDES.map((s, idx) => (
          <div
            key={s.title}
            className={`slide-nav-item ${idx === currentSlide ? "active" : ""}`}
            onClick={() => setCurrentSlide(idx)}
            style={{ display: "flex", flexDirection: "column", gap: 5 }}
          >
            <div className="slide-progress-line" style={{ width: 160, maxWidth: "30vw", height: 2.5, background: "rgba(255, 249, 236, 0.22)", borderRadius: 2, overflow: "hidden" }}>
              <div
                className="slide-progress-fill"
                style={{
                  width: idx === currentSlide ? "100%" : "0%",
                  height: "100%",
                  background: "#E8B84B",
                  opacity: idx === currentSlide ? 1 : 0,
                  transition: "width 0.4s ease, opacity 0.3s ease",
                }}
              />
            </div>
            <div className="slide-nav-title" style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "0.06em", color: idx === currentSlide ? "#E8B84B" : "rgba(255, 249, 236, 0.55)", transition: "color 0.3s ease" }}>
              {s.title}
            </div>
          </div>
        ))}
      </nav>

      {/* Scoped styles */}
      <style>{`
        .lumina-root { font-family: 'Karla', sans-serif; }
        .lumina-root .webgl-canvas { opacity: 0; transition: opacity 1.2s ease; pointer-events: none; }
        .lumina-root.loaded .webgl-canvas { opacity: 1; }

        .lumina-root .slide-title {
          font-family: 'Fraunces', serif;
          font-size: clamp(34px, 5.5vw, 68px);
          font-weight: 700;
          line-height: 1.05;
          color: #FFF9EC;
          text-shadow: 0 4px 28px rgba(20, 5, 6, 0.7);
          letter-spacing: -0.02em;
        }
        .lumina-root .slide-description {
          font-size: clamp(14px, 1.5vw, 17px);
          line-height: 1.6;
          color: rgba(255, 249, 236, 0.9);
          text-shadow: 0 2px 14px rgba(20, 5, 6, 0.7);
        }

        .lumina-root .slide-nav-item:hover .slide-nav-title {
          color: #FFF9EC !important;
        }

        @media (max-width: 768px) {
          .lumina-root .slides-navigation { display: none !important; }
          .lumina-root .slide-content { bottom: 12% !important; }
        }
      `}</style>
    </section>
  );
}
