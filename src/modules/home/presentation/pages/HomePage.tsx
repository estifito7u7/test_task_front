import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import {
  Box,
  GlobalStyles,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../../../main/I18n/hooks/useLocalization";
import projectService from "../../../projects/composition/projectService";
import type { DashboardStatsProjects } from "../../../projects/domain/models/DashboardStatsProjects";
import PageIntro from "../../../../core/ui/components/PageIntro";
import WelcomeSection from "../components/sections/WelcomeSection";
import ActivitySection from "../components/sections/ActivitySection";

const dashboardGlobalStyles = {
  "body:has(.professional-dashboard)": {
    overflow: "hidden",
    overscrollBehavior: "none",
  },
  "html:has(.professional-dashboard)": {
    overflow: "hidden",
    overscrollBehavior: "none",
  },
  "main:has(.professional-dashboard)": {
    overflow: "hidden !important",
    minHeight: "0",
    scrollbarWidth: "none",
  },
  "main:has(.professional-dashboard)::-webkit-scrollbar": {
    display: "none",
    width: "0",
    height: "0",
  },
  "@keyframes dashboard-reveal": {
    from: { opacity: "0", translate: "0 18px" },
    to: { opacity: "1", translate: "0 0" },
  },
  "@keyframes dashboard-preview-enter": {
    from: { opacity: "0", scale: ".95" },
    to: { opacity: "1", scale: "1" },
  },
  "@keyframes dashboard-float": {
    "0%, 100%": { translate: "0 0" },
    "50%": { translate: "0 -7px" },
  },
  "@keyframes dashboard-glow": {
    from: { transform: "translate(0, 0) scale(1)" },
    to: { transform: "translate(-25%, 20%) scale(1.2)" },
  },
  "@keyframes dashboard-scroll-cue": {
    "0%, 70%, 100%": { transform: "translateY(0)" },
    "85%": { transform: "translateY(4px)" },
  },
};

const HomePage = () => {
  const { t } = useLanguage();
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const scrollableSections = useMediaQuery(
    "(max-width: 599.95px), (max-height: 600px)",
  );
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const activeSection = useRef(0);
  const lockedUntil = useRef(0);
  const touchStart = useRef<number | null>(null);
  const statsRequestId = useRef(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  const [stats, setStats] = useState<DashboardStatsProjects | null>(null);
  const [failed, setFailed] = useState(false);

  const scrollToSection = useCallback((index: number) => {
    const next = Math.max(0, Math.min(1, index));
    if (Date.now() < lockedUntil.current || next === activeSection.current) {
      return;
    }

    lockedUntil.current = Date.now() + 650;
    activeSection.current = next;
    setCurrentSection(next);
  }, []);

  const loadStats = useCallback(async () => {
    const requestId = ++statsRequestId.current;
    setFailed(false);

    try {
      const nextStats = await projectService.getDashboardProjects();
      if (requestId === statsRequestId.current) {
        setStats(nextStats);
      }
    } catch {
      if (requestId === statsRequestId.current) {
        setStats(null);
        setFailed(true);
      }
    }
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    const direction = ["ArrowDown", "PageDown"].includes(event.key)
      ? 1
      : ["ArrowUp", "PageUp"].includes(event.key)
        ? -1
        : 0;
    if (!direction) return;

    event.preventDefault();
    scrollToSection(activeSection.current + direction);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStart.current =
      !scrollableSections && event.touches.length === 1
        ? event.touches[0].clientY
        : null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current !== null && event.changedTouches.length) {
      const delta = touchStart.current - event.changedTouches[0].clientY;
      if (Math.abs(delta) > 50) {
        scrollToSection(activeSection.current + (delta > 0 ? 1 : -1));
      }
    }
    touchStart.current = null;
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const updateHeight = () => {
      const viewportBottom =
        window.visualViewport?.height ?? window.innerHeight;
      const mainBottom =
        container.closest("main")?.getBoundingClientRect().bottom ??
        viewportBottom;
      setPanelHeight(
        Math.max(
          1,
          Math.floor(
            Math.min(viewportBottom, mainBottom) -
              container.getBoundingClientRect().top -
              20,
          ),
        ),
      );
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (container.parentElement) observer.observe(container.parentElement);
    window.addEventListener("resize", updateHeight);
    window.visualViewport?.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
      window.visualViewport?.removeEventListener("resize", updateHeight);
    };
  }, []);

  useEffect(() => {
    if (scrollableSections) return;

    const container = containerRef.current;
    if (!container) return;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      if (Math.abs(event.deltaY) >= 10) {
        scrollToSection(activeSection.current + (event.deltaY > 0 ? 1 : -1));
      }
    };

    container.addEventListener("wheel", onWheel, { passive: false });
    return () => container.removeEventListener("wheel", onWheel);
  }, [scrollToSection, scrollableSections]);

  useEffect(() => {
    void loadStats();
    return () => {
      statsRequestId.current += 1;
    };
  }, [loadStats]);

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <GlobalStyles styles={dashboardGlobalStyles} />
      <Box sx={{ mb: { xs: 2.5, md: 3 } }}>
        <PageIntro
          eyebrow={t("home.eyebrow")}
          title={t("home.title")}
          description={t("home.description")}
        />
      </Box>
      <Box
        ref={containerRef}
        className="professional-dashboard"
        tabIndex={0}
        aria-label={t("home.navigation.panel")}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        sx={[
          {
            position: "relative",
            width: "100%",
            minHeight: "0",
            overflow: "hidden",
            containerType: "size",
            outlineOffset: "-2px",
            touchAction: "pan-x",
            "& *": { boxSizing: "border-box" },
            "@media (prefers-reduced-motion: reduce)": {
              "& *": {
                animation: "none !important",
                transition: "none !important",
              },
              "& *::before": {
                animation: "none !important",
                transition: "none !important",
              },
              "& *::after": {
                animation: "none !important",
                transition: "none !important",
              },
            },
            "@media (max-width: 599.95px), (max-height: 600px)": {
              touchAction: "pan-y",
            },
          },
          {
            height: panelHeight ?? "calc(100dvh - 200px)",
            color: "text.primary",
            "--dashboard-accent": theme.palette.primary.main,
          },
        ]}
      >
        <Box
          sx={{
            position: "absolute",
            right: "0",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: "3",
            display: "grid",
            gap: "8px",
          }}
        >
          {[
            {
              label: t("home.navigation.welcome"),
              ariaLabel: t("home.navigation.viewWelcome"),
            },
            {
              label: t("home.navigation.activity"),
              ariaLabel: t("home.navigation.viewActivity"),
            },
          ].map(({ label, ariaLabel }, index) => (
            <Tooltip title={label} placement="left" key={index}>
              <IconButton
                type="button"
                aria-label={ariaLabel}
                aria-current={currentSection === index ? "step" : undefined}
                onClick={() => scrollToSection(index)}
                sx={{ width: 28, height: 32, p: 0.5 }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 6,
                    height: currentSection === index ? 20 : 6,
                    borderRadius: 1,
                    bgcolor:
                      currentSection === index
                        ? "primary.main"
                        : "text.disabled",
                    transition: "height .2s, background-color .2s",
                  }}
                />
              </IconButton>
            </Tooltip>
          ))}
        </Box>
        <>
          {[0, 1].map((section) => {
            const active = currentSection === section;
            return (
              <Box
                key={section}
                component={motion.section}
                aria-hidden={!active}
                inert={!active}
                initial={false}
                animate={{
                  opacity: active ? 1 : 0,
                  y: active ? 0 : section < currentSection ? -64 : 64,
                  scale: active ? 1 : 0.975,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
                sx={{
                  position: "absolute",
                  inset: "0 32px 0 0",
                  minWidth: 0,
                  minHeight: 0,
                  overflow: "hidden",
                  pointerEvents: active ? "auto" : "none",
                  display: "grid",
                  gridTemplateRows:
                    section === 0
                      ? "minmax(0, 1fr) 40px"
                      : "auto auto minmax(0, 1fr) 24px",
                  gap: section === 0 ? "8px" : "clamp(10px, 2.5cqh, 24px)",
                  pt: section === 0 ? 0 : 1,
                  "&[aria-hidden='false'] .hero-copy > *": {
                    animation:
                      "dashboard-reveal .8s cubic-bezier(.22, 1, .36, 1) both",
                  },
                  "&[aria-hidden='false'] .hero-copy > :nth-child(2)": {
                    animationDelay: ".08s",
                  },
                  "&[aria-hidden='false'] .hero-copy > :nth-child(3)": {
                    animationDelay: ".16s",
                  },
                  "&[aria-hidden='false'] .hero-copy > :nth-child(4)": {
                    animationDelay: ".24s",
                  },
                  "&[aria-hidden='false'] .hero-copy > :nth-child(5)": {
                    animationDelay: ".32s",
                  },
                  "&[aria-hidden='false'] .hero-preview": {
                    animation:
                      "dashboard-preview-enter .9s cubic-bezier(.22, 1, .36, 1) both, dashboard-float 7s ease-in-out 1s infinite",
                  },
                  "&[aria-hidden='false'] .workflow-card": {
                    animation:
                      "dashboard-reveal .7s cubic-bezier(.22, 1, .36, 1) .35s both",
                  },
                  "&[aria-hidden='false'] .dashboard-kpi, &[aria-hidden='false'] .dashboard-chart, &[aria-hidden='false'] .activity-heading":
                    {
                      animation:
                        "dashboard-reveal .65s cubic-bezier(.22, 1, .36, 1) both",
                    },
                  "&[aria-hidden='false'] .dashboard-kpi:nth-child(1)": {
                    animationDelay: ".08s",
                  },
                  "&[aria-hidden='false'] .dashboard-kpi:nth-child(2)": {
                    animationDelay: ".14s",
                  },
                  "&[aria-hidden='false'] .dashboard-kpi:nth-child(3)": {
                    animationDelay: ".20s",
                  },
                  "&[aria-hidden='false'] .dashboard-kpi:nth-child(4)": {
                    animationDelay: ".26s",
                  },
                  "&[aria-hidden='false'] .dashboard-chart": {
                    animationDelay: ".3s",
                  },
                  "&[aria-hidden='false'] .dashboard-chart:nth-child(2)": {
                    animationDelay: ".38s",
                  },
                  "@container (max-width: 480px)": { right: "24px" },
                  "@container (max-height: 490px)":
                    section === 0 ? {} : { gap: "8px" },
                  "@container (max-width: 480px) and (max-height: 490px)":
                    section === 0
                      ? {}
                      : { gridTemplateRows: "auto auto minmax(0, 1fr) 18px" },
                  "@media (max-width: 599.95px), (max-height: 600px)": {
                    overflowY: "auto",
                    overscrollBehaviorY: "contain",
                    pb: 1,
                    gridTemplateRows:
                      section === 0 ? "auto auto" : "auto auto auto auto",
                    alignContent: "start",
                  },
                }}
              >
                {section === 0 ? (
                  <WelcomeSection
                    stats={stats}
                    onShowActivity={() => scrollToSection(1)}
                    onOpenProjects={() => navigate("/projects")}
                  />
                ) : (
                  <ActivitySection
                    stats={stats}
                    failed={failed}
                    onBack={() => scrollToSection(0)}
                    onRetry={() => void loadStats()}
                  />
                )}
              </Box>
            );
          })}
        </>
      </Box>
    </Box>
  );
};
export default HomePage;
