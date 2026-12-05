import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import type { ListRenderItem } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useEvent, useEventListener } from "expo";
import { LinearGradient } from "expo-linear-gradient";
import { VideoView, useVideoPlayer } from "expo-video";
import type { VideoPlayer } from "expo-video";

import API from "@/_duplicates/api/api";
import { COLORS } from "@/shared/theme/colors";
import {
  mapVideoStories,
  type BackendVideoStory,
} from "../services/homeContentService";
import type { HomeVideoItem } from "../types/home.types";

/* ------------------------------------------------------------------ */
/* Layout settings (change these to resize the cards)                  */
/* ------------------------------------------------------------------ */
const CARD_WIDTH_RATIO = 0.44; // card width as a share of the screen width
const MAX_CARD_WIDTH = 190; // never wider than this
const CARD_RATIO = 16 / 9; // card height = width * ratio

// Visible space between the centre video and the side videos (in px).
const VISIBLE_GAP = 10;

// Side videos are shown at this size vs the centre video.
const SIDE_SCALE = 0.84;

// 3D curve: how much side videos turn. 0 = flat, bigger = more stretched look.
const SIDE_TILT = 28; // degrees

const TIME_UPDATE_INTERVAL = 0.25;

// Premium theme
const GOLD = "#E8C27A";
const GOLD_SOFT = "rgba(232,194,122,0.35)";

// Only cards this close to the centre create a video player.
// 2 = at most 5 players. Use 1 (3 players) for low-end Android phones.
const PLAYER_RANGE = 2;

// Infinite loop: the list is repeated this many times and we silently jump
// back to the middle copy when the user gets near either end.
const LOOP_COPIES = 9;

interface LoopItem {
  key: string;
  item: HomeVideoItem;
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

// Player mutations stay inside the hook that created the player.
function useReelPlayer(source: HomeVideoItem["source"], initiallyMuted: boolean) {
  const playerRef = useRef<VideoPlayer | null>(null);

  const player = useVideoPlayer(source, (videoPlayer) => {
    playerRef.current = videoPlayer;
    videoPlayer.loop = true;
    videoPlayer.muted = initiallyMuted;
    videoPlayer.timeUpdateEventInterval = TIME_UPDATE_INTERVAL;
  });

  const setMuted = useCallback((value: boolean) => {
    if (playerRef.current) {
      playerRef.current.muted = value;
    }
  }, []);

  return { player, setMuted };
}

/* ------------------------------------------------------------------ */
/* Progress bar: animates on the native thread, never re-renders       */
/* ------------------------------------------------------------------ */
function ProgressBar({ player, width }: { player: VideoPlayer; width: number }) {
  const progress = useMemo(() => new Animated.Value(0), []);
  const lastValue = useRef(0);

  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    const duration = player.duration;
    if (!(duration > 0)) return;

    const next = Math.min(1, Math.max(0, currentTime / duration));
    const restarted = next < lastValue.current;
    lastValue.current = next;

    if (restarted) {
      progress.setValue(next); // jump back instantly when the video loops
      return;
    }

    Animated.timing(progress, {
      toValue: next,
      duration: TIME_UPDATE_INTERVAL * 1000,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  });

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, 0],
  });

  return (
    <View style={styles.progressTrack} pointerEvents="none">
      <Animated.View
        style={[styles.progressFill, { transform: [{ translateX }] }]}
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* The video itself (mounted only for cards near the centre)           */
/* ------------------------------------------------------------------ */
interface VideoLayerProps {
  item: HomeVideoItem;
  width: number;
  isActive: boolean;
  muted: boolean;
  paused: boolean;
}

function VideoLayer({ item, width, isActive, muted, paused }: VideoLayerProps) {
  const [firstFrame, setFirstFrame] = useState(false);
  const { player, setMuted } = useReelPlayer(item.source, muted);

  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });

  useEffect(() => {
    setMuted(muted);
  }, [muted, setMuted]);

  // Only the centred card plays.
  useEffect(() => {
    if (isActive && !paused) {
      player.play();
    } else {
      player.pause();
    }
  }, [isActive, paused, player]);

  const duration = player.duration;
  const durationText =
    status === "readyToPlay" && duration > 0
      ? formatDuration(duration)
      : (item.durationLabel ?? "0:00");
  const showLoader =
    !firstFrame && status !== "readyToPlay" && status !== "error";

  return (
    <>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        playsInline
        // Android: textureView follows scale/opacity animations cleanly.
        surfaceType="textureView"
        onFirstFrameRender={() => setFirstFrame(true)}
      />

      {!firstFrame && item.thumbnail ? (
        <Image
          source={{ uri: item.thumbnail }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : null}

      {showLoader && (
        <View style={styles.centered} pointerEvents="none">
          <ActivityIndicator color={COLORS.white} size="small" />
        </View>
      )}

      {status === "error" && (
        <View style={styles.centered} pointerEvents="none">
          <Ionicons name="alert-circle-outline" size={24} color={COLORS.white} />
          <Text style={styles.errorText}>Video unavailable</Text>
        </View>
      )}

      {(!isActive || paused) && !showLoader && status !== "error" && (
        <View style={styles.centered} pointerEvents="none">
          <PlayBadge />
        </View>
      )}

      <View style={styles.timePill} pointerEvents="none">
        <Ionicons name="videocam-outline" size={9} color={COLORS.white} />
        <Text style={styles.timeText}>{durationText}</Text>
      </View>

      {isActive && <ProgressBar player={player} width={width} />}
    </>
  );
}

function PlayBadge() {
  return (
    <View style={styles.bigPlay}>
      <Ionicons
        name="play"
        size={22}
        color={COLORS.white}
        style={styles.playIconOffset}
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* One slide (memoised: only re-renders when its own props change)     */
/* ------------------------------------------------------------------ */
interface SlideProps {
  item: HomeVideoItem;
  index: number;
  width: number;
  height: number;
  gap: number;
  scrollX: Animated.Value;
  hasPlayer: boolean;
  isActive: boolean;
  muted: boolean;
  paused: boolean;
  onToggleMute: () => void;
  onTogglePause: (index: number) => void;
  onSelect: (index: number) => void;
  onPressItem?: (item: HomeVideoItem) => void;
}

const Slide = memo(function Slide({
  item,
  index,
  width,
  height,
  gap,
  scrollX,
  hasPlayer,
  isActive,
  muted,
  paused,
  onToggleMute,
  onTogglePause,
  onSelect,
  onPressItem,
}: SlideProps) {
  const animatedStyle = useMemo(() => {
    const step = width + gap;
    const inputRange = [(index - 1) * step, index * step, (index + 1) * step];

    return {
      opacity: scrollX.interpolate({
        inputRange,
        outputRange: [0.85, 1, 0.85],
        extrapolate: "clamp",
      }),
      transform: [
        { perspective: 800 }, // must stay first, gives the 3D depth
        {
          rotateY: scrollX.interpolate({
            inputRange,
            // card on the right, centre, card on the left
            outputRange: [`-${SIDE_TILT}deg`, "0deg", `${SIDE_TILT}deg`],
            extrapolate: "clamp",
          }),
        },
        {
          scale: scrollX.interpolate({
            inputRange,
            outputRange: [SIDE_SCALE, 1, SIDE_SCALE],
            extrapolate: "clamp",
          }),
        },
      ],
    };
  }, [gap, index, scrollX, width]);

  const handlePress = () => {
    if (isActive) {
      onTogglePause(index);
    } else {
      onSelect(index);
    }
    onPressItem?.(item);
  };

  return (
    <Animated.View
      style={[
        styles.cardShadow,
        { width, height, marginRight: gap },
        animatedStyle,
      ]}
    >
      <Pressable
        style={[styles.card, { width, height }]}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}. ${
          isActive && !paused ? "Playing" : "Paused"
        }`}
      >
        {hasPlayer ? (
          <VideoLayer
            item={item}
            width={width}
            isActive={isActive}
            muted={muted}
            paused={paused}
          />
        ) : (
          <>
            {item.thumbnail ? (
              <Image
                source={{ uri: item.thumbnail }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : null}
            <View style={styles.centered} pointerEvents="none">
              <PlayBadge />
            </View>
          </>
        )}

        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.55)"] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          pointerEvents="none"
          style={styles.bottomScrim}
        />

        <Pressable
          style={styles.soundButton}
          onPress={(event) => {
            event.stopPropagation();
            onToggleMute();
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={muted ? "Unmute video" : "Mute video"}
        >
          <Ionicons
            name={muted ? "volume-mute" : "volume-high"}
            size={14}
            color={COLORS.white}
          />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
});

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
interface HomeVideoAddProps {
  title?: string;
  videos?: HomeVideoItem[];
  onSeeAll?: () => void;
  onPressItem?: (item: HomeVideoItem) => void;
}

export default function HomeVideoAdd({
  title = "Videos",
  videos,
  onSeeAll,
  onPressItem,
}: HomeVideoAddProps) {
  const { width } = useWindowDimensions();

  const [remoteVideos, setRemoteVideos] = useState<HomeVideoItem[]>([]);
  const [isLoading, setIsLoading] = useState(!videos);
  const videoItems = videos ?? remoteVideos;

  // Load active videos from the backend unless the caller supplies its own list.
  useEffect(() => {
    if (videos) {
      return;
    }

    let isMounted = true;

    async function loadVideos() {
      try {
        const res = await API.get("/videos");
        const rawVideos: BackendVideoStory[] = Array.isArray(res.data?.videos)
          ? res.data.videos
          : [];
        if (!isMounted) return;

        setRemoteVideos(mapVideoStories(rawVideos));
      } catch (err) {
        console.warn("Failed to fetch home videos:", err);
        if (isMounted) setRemoteVideos([]);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadVideos();
    return () => {
      isMounted = false;
    };
  }, [videos]);

  const cardWidth = Math.min(MAX_CARD_WIDTH, Math.round(width * CARD_WIDTH_RATIO));
  const cardHeight = Math.round(cardWidth * CARD_RATIO);

  // A shrunken, tilted side card leaves empty space around it. A negative margin
  // pulls the cards back together so the visible gap equals VISIBLE_GAP.
  const sideWidthRatio = SIDE_SCALE * Math.cos((SIDE_TILT * Math.PI) / 180);
  const gap = Math.round(VISIBLE_GAP - ((1 - sideWidthRatio) * cardWidth) / 2);
  const slideStep = cardWidth + gap;
  const sidePad = Math.round((width - cardWidth) / 2);

  const count = videoItems.length;
  const loopEnabled = count > 1;
  const copies = loopEnabled ? LOOP_COPIES : 1;
  const startIndex = loopEnabled ? Math.floor(copies / 2) * count : 0;

  const loopData = useMemo<LoopItem[]>(() => {
    const result: LoopItem[] = [];
    for (let c = 0; c < copies; c += 1) {
      videoItems.forEach((item) => {
        result.push({ key: `${c}-${item.id}`, item });
      });
    }
    return result;
  }, [videoItems, copies]);

  const listRef = useRef<FlatList<LoopItem>>(null);
  const [scrollX] = useState(() => new Animated.Value(startIndex * slideStep));
  const activeIndexRef = useRef(startIndex);
  // While scrolling programmatically we ignore the in-between indexes.
  const targetIndexRef = useRef<number | null>(null);
  const recenterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Tracks whether the list was mounted with data already available.
  const loadedCountRef = useRef(count);

  const [activeIndex, setActiveIndex] = useState(startIndex);
  const [pausedIndex, setPausedIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);

  const realIndex = count > 0 ? activeIndex % count : 0;

  const clearRecenterTimer = useCallback(() => {
    if (recenterTimer.current) {
      clearTimeout(recenterTimer.current);
      recenterTimer.current = null;
    }
  }, []);

  useEffect(() => clearRecenterTimer, [clearRecenterTimer]);

  const activate = useCallback((index: number) => {
    if (index === activeIndexRef.current) return;
    activeIndexRef.current = index;
    setActiveIndex(index);
    setPausedIndex(null);
  }, []);

  // Keep the current card centred after rotation / screen size changes.
  useEffect(() => {
    const offset = activeIndexRef.current * slideStep;
    listRef.current?.scrollToOffset({ offset, animated: false });
    scrollX.setValue(offset);
  }, [scrollX, slideStep]);

  // When videos arrive after mount, start from the middle copy so looping works.
  useEffect(() => {
    if (count === 0 || loadedCountRef.current === count) return;
    loadedCountRef.current = count;

    const target = loopEnabled ? startIndex : 0;
    activeIndexRef.current = target;
    setActiveIndex(target);
    setPausedIndex(null);

    const offset = target * slideStep;
    listRef.current?.scrollToOffset({ offset, animated: false });
    scrollX.setValue(offset);
  }, [count, loopEnabled, scrollX, slideStep, startIndex]);

  // Silently jump back to the middle copy when we get near either end.
  const recenter = useCallback(
    (index: number) => {
      if (!loopEnabled) return;
      if (index >= count && index <= (copies - 1) * count - 1) return;

      const target = startIndex + (index % count);
      listRef.current?.scrollToOffset({
        offset: target * slideStep,
        animated: false,
      });
      activate(target);
    },
    [activate, copies, count, loopEnabled, slideStep, startIndex]
  );

  const scrollToIndex = useCallback(
    (index: number) => {
      const safe = Math.max(0, Math.min(loopData.length - 1, index));
      targetIndexRef.current = safe;
      listRef.current?.scrollToOffset({
        offset: safe * slideStep,
        animated: true,
      });
      activate(safe);

      // Fallback in case no momentum-end event fires for programmatic scrolls.
      clearRecenterTimer();
      recenterTimer.current = setTimeout(() => {
        targetIndexRef.current = null;
        recenter(activeIndexRef.current);
      }, 500);
    },
    [activate, clearRecenterTimer, loopData.length, recenter, slideStep]
  );

  const indexFromEvent = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const raw = Math.round(event.nativeEvent.contentOffset.x / slideStep);
      return Math.max(0, Math.min(loopData.length - 1, raw));
    },
    [loopData.length, slideStep]
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = indexFromEvent(event);
      if (targetIndexRef.current !== null) {
        if (index === targetIndexRef.current) targetIndexRef.current = null;
        return;
      }
      activate(index);
    },
    [activate, indexFromEvent]
  );

  // Keep the latest handler available to the animated listener.
  const onScroll = useMemo(
    () =>
      // The listener is called by native scroll events, never during render.
      // eslint-disable-next-line react-hooks/refs
      Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
        listener: handleScroll,
      }),
    [handleScroll, scrollX]
  );

  const handleScrollBeginDrag = useCallback(() => {
    targetIndexRef.current = null;
    clearRecenterTimer();
  }, [clearRecenterTimer]);

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = indexFromEvent(event);
      // Ignore the end of an older scroll when side cards are tapped quickly.
      if (targetIndexRef.current !== null && index !== targetIndexRef.current) {
        return;
      }
      targetIndexRef.current = null;
      clearRecenterTimer();
      activate(index);
      recenter(index);
    },
    [activate, clearRecenterTimer, indexFromEvent, recenter]
  );

  const toggleMute = useCallback(() => setMuted((value) => !value), []);
  const togglePause = useCallback(
    (index: number) =>
      setPausedIndex((current) => (current === index ? null : index)),
    []
  );

  const renderItem: ListRenderItem<LoopItem> = useCallback(
    ({ item: entry, index }) => (
      <Slide
        item={entry.item}
        index={index}
        width={cardWidth}
        height={cardHeight}
        gap={gap}
        scrollX={scrollX}
        hasPlayer={Math.abs(index - activeIndex) <= PLAYER_RANGE}
        isActive={index === activeIndex}
        muted={muted}
        paused={pausedIndex === index}
        onToggleMute={toggleMute}
        onTogglePause={togglePause}
        onSelect={scrollToIndex}
        onPressItem={onPressItem}
      />
    ),
    [
      activeIndex,
      cardHeight,
      cardWidth,
      gap,
      muted,
      onPressItem,
      pausedIndex,
      scrollToIndex,
      scrollX,
      toggleMute,
      togglePause,
    ]
  );

  if (count === 0) {
    if (!isLoading) return null;

    return (
      <LinearGradient
        colors={["#2A1766", "#170F3D", "#0B0820"] as const}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.section}
      >
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>
        </View>

        <View style={[styles.loadingWrap, { height: cardHeight }]}>
          <ActivityIndicator color={GOLD} />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={["#2A1766", "#170F3D", "#0B0820"] as const}
      locations={[0, 0.5, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.section}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <Pressable
          onPress={onSeeAll}
          style={({ pressed }) => [styles.viewAll, pressed && styles.pressed]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="See all videos"
        >
          <Text style={styles.viewAllText}>See All</Text>
          <Ionicons name="chevron-forward" size={13} color={GOLD} />
        </Pressable>
      </View>

      <View>
        <Animated.FlatList
          ref={listRef as any}
          data={loopData}
          renderItem={renderItem as any}
          keyExtractor={(entry: any) => entry.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={slideStep}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          bounces={false}
          overScrollMode="never"
          initialScrollIndex={startIndex}
          contentContainerStyle={{
            paddingLeft: sidePad,
            paddingRight: Math.max(0, sidePad - gap),
            paddingVertical: 14,
          }}
          // offset ignores the side padding on purpose, so that
          // initialScrollIndex lands the chosen card in the centre.
          getItemLayout={(_: unknown, index: number) => ({
            length: slideStep,
            offset: index * slideStep,
            index,
          })}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onScrollBeginDrag={handleScrollBeginDrag}
          onMomentumScrollEnd={handleMomentumEnd}
          initialNumToRender={5}
          maxToRenderPerBatch={3}
          windowSize={5}
          removeClippedSubviews={false}
        />

      </View>

      {count > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {videoItems.map((video, index) => (
            <View
              key={video.id}
              style={[styles.dot, index === realIndex && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 8,
    paddingTop: 20,
    paddingBottom: 17,
    borderWidth: 1,
    borderColor: GOLD_SOFT,
    borderRadius: 26,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  loadingWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flex: 1,
    marginRight: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  title: {
    flexShrink: 1,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: "700",
    color: COLORS.white,
    letterSpacing: -0.2,
  },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 24,
    paddingLeft: 10,
    paddingRight: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GOLD_SOFT,
    backgroundColor: "rgba(232,194,122,0.1)",
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: GOLD,
  },
  pressed: {
    opacity: 0.6,
  },
  cardShadow: {
    borderRadius: 22,
    backgroundColor: "#1A1A1A",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 7,
  },
  card: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#1A1A1A",
    borderWidth: 1.5,
    borderColor: GOLD_SOFT,
  },
  soundButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  centered: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  bigPlay: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.38)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  playIconOffset: {
    marginLeft: 3,
  },
  errorText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.white,
  },
  bottomScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
  },
  timePill: {
    position: "absolute",
    right: 8,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  timeText: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.white,
  },
  progressTrack: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  progressFill: {
    width: "100%",
    height: "100%",
    backgroundColor: GOLD,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginVertical: 2, // keeps the same row height as before
    marginHorizontal: 3,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  dotActive: {
    width: 18,
    backgroundColor: GOLD,
  },
});