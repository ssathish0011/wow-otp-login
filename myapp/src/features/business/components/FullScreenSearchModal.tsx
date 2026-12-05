import React, { useEffect, useMemo, useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { WOW_COLORS } from "@/shared/theme/colors";
import {
  ALL_BUSINESS_LISTINGS,
  BUSINESS_CATEGORIES,
  POPULAR_SEARCH_TERMS,
} from "../data/businessListingData";
import { BusinessListingItem } from "../types/business.types";

interface FullScreenSearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectSearch: (query: string, category?: string) => void;
  onSelectBusiness?: (business: BusinessListingItem) => void;
  initialQuery?: string;
}

const MAX_RESULTS = 8;
const MAX_RECENT = 6;

/** Renders text with the matching part of the query emphasised. */
function HighlightedText({
  text,
  query,
  style,
}: {
  text: string;
  query: string;
  style: StyleProp<TextStyle>;
}) {
  const q = query.trim().toLowerCase();
  const start = q ? text.toLowerCase().indexOf(q) : -1;

  return (
    <Text style={style} numberOfLines={1}>
      {start < 0 ? (
        text
      ) : (
        <>
          {text.slice(0, start)}
          <Text style={styles.highlight}>{text.slice(start, start + q.length)}</Text>
          {text.slice(start + q.length)}
        </>
      )}
    </Text>
  );
}

export default function FullScreenSearchModal({
  visible,
  onClose,
  onSelectSearch,
  onSelectBusiness,
  initialQuery = "",
}: FullScreenSearchModalProps) {
  const insets = useSafeAreaInsets();
  const topInset =
    insets.top > 0
      ? insets.top
      : Platform.OS === "android"
        ? RNStatusBar.currentHeight || 0
        : 0;

  const [query, setQuery] = useState(initialQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Bridal Makeup Studio",
    "Silk Sarees Mylapore",
    "Homemade Tiffin",
    "Aari Work Tailoring",
  ]);

  const trimmed = query.trim();

  // Reset the input each time the modal is opened
  useEffect(() => {
    if (visible) setQuery(initialQuery);
  }, [visible, initialQuery]);

  const handleSelectTerm = (term: string, category?: string) => {
    if (term) {
      setRecentSearches((prev) =>
        [term, ...prev.filter((t) => t !== term)].slice(0, MAX_RECENT)
      );
    }
    Keyboard.dismiss();
    onSelectSearch(term, category);
    onClose();
  };

  const handleSelectResult = (business: BusinessListingItem) => {
    if (!onSelectBusiness) {
      handleSelectTerm(business.name);
      return;
    }
    Keyboard.dismiss();
    onSelectBusiness(business);
    onClose();
  };

  const handleRemoveRecent = (termToRemove: string) => {
    setRecentSearches((prev) => prev.filter((t) => t !== termToRemove));
  };

  // Every typed word must match somewhere; name matches are listed first
  const matches = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const words = q.split(/\s+/);

    const rank = (b: BusinessListingItem) => {
      const name = b.name.toLowerCase();
      if (name.startsWith(q)) return 0;
      if (name.includes(q)) return 1;
      return 2;
    };

    return ALL_BUSINESS_LISTINGS.filter((b) => {
      const haystack = [b.name, b.category, b.subCategory, b.location, ...b.specialities]
        .join(" ")
        .toLowerCase();
      return words.every((w) => haystack.includes(w));
    }).sort((a, b) => rank(a) - rank(b));
  }, [query]);

  const matchingCategories = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    return BUSINESS_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 4);
  }, [query]);

  const results = matches.slice(0, MAX_RESULTS);

  const renderResults = () => {
    if (matches.length === 0) {
      return (
        <View style={styles.noMatchBox}>
          <View style={styles.noMatchIcon}>
            <Ionicons name="search-outline" size={30} color={WOW_COLORS.primaryPink} />
          </View>
          <Text style={styles.noMatchTitle}>No matches for "{trimmed}"</Text>
          <Text style={styles.noMatchText}>
            Check the spelling or try a shorter word.
          </Text>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => handleSelectTerm(trimmed)}
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>Search all businesses</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View>
        {matchingCategories.length > 0 && (
          <View style={styles.matchCategoryWrap}>
            {matchingCategories.map((cat) => (
              <Pressable
                key={cat.id}
                style={styles.chip}
                onPress={() => handleSelectTerm("", cat.name)}
                accessibilityRole="button"
              >
                <Ionicons name={cat.iconName} size={13} color={WOW_COLORS.primaryPink} />
                <Text style={styles.chipText}>{cat.name}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.resultCount}>
          {matches.length} {matches.length === 1 ? "result" : "results"}
        </Text>

        {results.map((item) => {
          const q = trimmed.toLowerCase();
          const speciality = item.specialities.find((s) => s.toLowerCase().includes(q));
          const categoryIcon =
            BUSINESS_CATEGORIES.find((c) => c.name === item.category)?.iconName ??
            "storefront-outline";

          return (
            <Pressable
              key={item.id}
              style={({ pressed }) => [styles.resultRow, pressed && styles.rowPressed]}
              onPress={() => handleSelectResult(item)}
              accessibilityRole="button"
            >
              <View style={styles.resultIcon}>
                <Ionicons name={categoryIcon} size={20} color={WOW_COLORS.primaryPink} />
              </View>

              <View style={styles.resultMeta}>
                <HighlightedText text={item.name} query={trimmed} style={styles.resultTitle} />
                <HighlightedText
                  text={speciality ?? item.subCategory}
                  query={trimmed}
                  style={styles.resultSubtitle}
                />
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={12} color="#9CA3AF" />
                  <HighlightedText
                    text={item.location}
                    query={trimmed}
                    style={styles.locationText}
                  />
                </View>
              </View>

              <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            </Pressable>
          );
        })}

        <Pressable
          style={styles.seeAllRow}
          onPress={() => handleSelectTerm(trimmed)}
          accessibilityRole="button"
        >
          <Text style={styles.seeAllText} numberOfLines={1}>
            See all results for "{trimmed}"
          </Text>
          <Ionicons name="chevron-back" size={16} color={WOW_COLORS.primaryPink} />
        </Pressable>
      </View>
    );
  };

  const renderDiscover = () => (
    <View>
      {recentSearches.length > 0 && (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.titleWithIcon}>
              <Ionicons name="time-outline" size={16} color={WOW_COLORS.primaryPink} />
              <Text style={styles.sectionTitle}>Recent Searches</Text>
            </View>
            <Pressable onPress={() => setRecentSearches([])} hitSlop={8}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </Pressable>
          </View>

          {recentSearches.map((term) => (
            <View key={term} style={styles.recentRow}>
              <Pressable
                style={styles.recentTextPressable}
                onPress={() => handleSelectTerm(term)}
              >
                <Ionicons name="search-outline" size={16} color="#9CA3AF" />
                <Text style={styles.recentTermText}>{term}</Text>
              </Pressable>
              <Pressable
                onPress={() => handleRemoveRecent(term)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${term}`}
              >
                <Ionicons name="close" size={16} color="#9CA3AF" />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <View style={styles.sectionBlock}>
        <View style={[styles.titleWithIcon, styles.titleSpacing]}>
          <Ionicons name="trending-up" size={16} color={WOW_COLORS.primaryPink} />
          <Text style={styles.sectionTitle}>Trending on WOW</Text>
        </View>
        <View style={styles.chipsWrap}>
          {POPULAR_SEARCH_TERMS.map((term) => (
            <Pressable
              key={term}
              style={styles.chip}
              onPress={() => handleSelectTerm(term)}
              accessibilityRole="button"
            >
              <Ionicons name="flame" size={12} color={WOW_COLORS.primaryPink} />
              <Text style={styles.chipText}>{term}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.sectionBlock}>
        <View style={[styles.titleWithIcon, styles.titleSpacing]}>
          <Ionicons name="grid-outline" size={16} color={WOW_COLORS.primaryPink} />
          <Text style={styles.sectionTitle}>Explore Categories</Text>
        </View>
        <View style={styles.catGrid}>
          {BUSINESS_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              style={styles.catGridItem}
              onPress={() => handleSelectTerm("", cat.name)}
              accessibilityRole="button"
            >
              <View style={styles.catIconCircle}>
                <Ionicons name={cat.iconName} size={18} color={WOW_COLORS.primaryPink} />
              </View>
              <Text style={styles.catGridLabel} numberOfLines={2}>
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { paddingTop: topInset > 0 ? topInset + 6 : 12 }]}>
        <View style={styles.headerBar}>
          <Pressable
            style={styles.backButton}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={24} color={WOW_COLORS.primaryText} />
          </Pressable>

          <View style={styles.searchInputWrap}>
            <Ionicons name="search" size={18} color={WOW_COLORS.primaryPink} />
            <TextInput
              style={styles.textInput}
              placeholder="Search businesses, services..."
              placeholderTextColor="#9CA3AF"
              value={query}
              onChangeText={setQuery}
              autoFocus
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={() => {
                if (trimmed) handleSelectTerm(trimmed);
              }}
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery("")}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear input"
              >
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </Pressable>
            )}
          </View>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 30 },
          ]}
        >
          {trimmed ? renderResults() : renderDiscover()}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WOW_COLORS.white },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: WOW_COLORS.border,
    gap: 8,
  },
  backButton: { padding: 6 },
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: WOW_COLORS.background,
    borderWidth: 1,
    borderColor: WOW_COLORS.primaryPink,
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 44,
  },
  textInput: {
    flex: 1,
    height: "100%",
    paddingVertical: 0, // stops Android clipping the text
    fontSize: 14,
    color: WOW_COLORS.primaryText,
  },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },

  // Search results
  matchCategoryWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  resultCount: {
    fontSize: 12,
    fontWeight: "600",
    color: WOW_COLORS.secondaryText,
    marginBottom: 4,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: WOW_COLORS.border,
  },
  rowPressed: { opacity: 0.6 },
  resultIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: WOW_COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
  },
  resultMeta: { flex: 1, gap: 2 },
  resultTitle: { fontSize: 15, fontWeight: "600", color: WOW_COLORS.primaryText },
  resultSubtitle: { fontSize: 12, color: WOW_COLORS.secondaryText },
  highlight: { color: WOW_COLORS.primaryPink, fontWeight: "800" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  locationText: { flex: 1, fontSize: 12, color: WOW_COLORS.secondaryText },
  seeAllRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 16,
  },
  seeAllText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "700",
    color: WOW_COLORS.primaryPink,
  },

  // Empty result
  noMatchBox: { alignItems: "center", paddingVertical: 48, paddingHorizontal: 24 },
  noMatchIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: WOW_COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  noMatchTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: WOW_COLORS.primaryText,
    textAlign: "center",
  },
  noMatchText: {
    fontSize: 13,
    color: WOW_COLORS.secondaryText,
    textAlign: "center",
    marginTop: 6,
  },
  primaryBtn: {
    marginTop: 20,
    backgroundColor: WOW_COLORS.primaryPink,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 22,
  },
  primaryBtnText: { color: WOW_COLORS.white, fontSize: 13, fontWeight: "700" },

  // Discover state
  sectionBlock: { marginBottom: 24 },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  titleWithIcon: { flexDirection: "row", alignItems: "center", gap: 6 },
  titleSpacing: { marginBottom: 12 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: WOW_COLORS.primaryText,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  clearAllText: { fontSize: 12, color: WOW_COLORS.primaryPink, fontWeight: "700" },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: WOW_COLORS.border,
  },
  recentTextPressable: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },
  recentTermText: { fontSize: 14, color: WOW_COLORS.primaryText },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: WOW_COLORS.softPink,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  chipText: { fontSize: 12, fontWeight: "700", color: WOW_COLORS.primaryPink },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  catGridItem: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: WOW_COLORS.background,
    borderWidth: 1,
    borderColor: WOW_COLORS.border,
    borderRadius: 12,
    padding: 10,
  },
  catIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: WOW_COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
  },
  catGridLabel: { flex: 1, fontSize: 12, fontWeight: "600", color: WOW_COLORS.primaryText },
});