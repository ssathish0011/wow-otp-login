import React, { ReactNode, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WOW_COLORS } from "@/shared/theme/colors";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearCredentials, selectAuth } from "@/features/auth/slices/authSlice";
import { clearSession } from "@/_duplicates/utils/auth";
import { useLocation } from "@/shared/context/LocationContext";
import { useNotifications } from "@/features/notifications/services/notificationService";

/* ------------------------------------------------------------------ */
/* Placeholder data – replace with API data                            */
/* ------------------------------------------------------------------ */

type EnquiryStatus = "Replied" | "Pending";

const ENQUIRIES: {
  id: string;
  business: string;
  message: string;
  status: EnquiryStatus;
  when: string;
}[] = [
    {
      id: "1",
      business: "Aura Beauty Studio",
      message:
        "Hi, I would like to book a bridal hair and makeup appointment for next month.",
      status: "Replied",
      when: "2 days ago",
    },
    {
      id: "2",
      business: "Ira Boutique",
      message: "Do you do custom bridal blouse stitching with Aari embroidery?",
      status: "Pending",
      when: "4 days ago",
    },
  ];

const REVIEWS: {
  id: string;
  business: string;
  rating: number;
  message: string;
  when: string;
}[] = [
    {
      id: "1",
      business: "Amma's Kitchen",
      rating: 5,
      message:
        "The home meals are heavenly! Traditional South Indian flavours made with pure ghee and love.",
      when: "5 Nov 2026",
    },
  ];

/* ------------------------------------------------------------------ */
/* Small reusable pieces (defined OUTSIDE the screen so they don't     */
/* remount on every render)                                            */
/* ------------------------------------------------------------------ */

function MenuItem({
  icon,
  title,
  value,
  onPress,
  right,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      android_ripple={{ color: "#F3F4F6" }}
      style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={title}
    >
      <Ionicons name={icon} size={21} color="#4B5563" />
      <Text style={styles.menuTitle} numberOfLines={1}>
        {title}
      </Text>
      {!!value && (
        <Text style={styles.menuValue} numberOfLines={1}>
          {value}
        </Text>
      )}
      {right ?? <Ionicons name="chevron-forward" size={17} color="#C4C8CF" />}
    </Pressable>
  );
}

function Shortcut({
  icon,
  label,
  badge,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.shortcut, pressed && styles.faded]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={styles.shortcutIcon}>
        <Ionicons name={icon} size={22} color={WOW_COLORS.primaryPink} />
        {!!badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 99 ? "99+" : badge}</Text>
          </View>
        )}
      </View>
      <Text style={styles.shortcutLabel}>{label}</Text>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

function BottomSheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modalOverlay}>
          {/* Tap outside to dismiss */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel="Close"
          />
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                style={styles.closeBtn}
                accessibilityLabel="Close"
              >
                <Ionicons name="close" size={18} color="#374151" />
              </Pressable>
            </View>
            {children}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function EmptyState({
  icon,
  title,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={28} color={WOW_COLORS.primaryPink} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={n <= value ? "star" : "star-outline"}
          size={14}
          color="#F59E0B"
        />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

export default function ProfileCard() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const { userLocation, setLocationSheetVisible } = useLocation();

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };
  const { unreadCount } = useNotifications();

  const [enquiriesVisible, setEnquiriesVisible] = useState(false);
  const [reviewsVisible, setReviewsVisible] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);

  const isLoggedIn = Boolean(auth.token);
  const userName = auth.user?.name || "Priya Sharma";
  const userEmail = auth.user?.email || "priya.sharma@example.com";

  // Edit-profile form state
  const [nameInput, setNameInput] = useState(userName);
  const [emailInput, setEmailInput] = useState(userEmail);

  const openEdit = () => {
    setNameInput(userName);
    setEmailInput(userEmail);
    setEditVisible(true);
  };

  const saveProfile = () => {
    if (!nameInput.trim()) {
      Alert.alert("Name required", "Please enter your full name.");
      return;
    }
    // TODO: dispatch(updateProfile({ name: nameInput, email: emailInput }))
    setEditVisible(false);
    Alert.alert("Profile updated", "Your profile details are saved.");
  };

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await clearSession();
          dispatch(clearCredentials());
          router.replace("/home");
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      {/* ---------------- TOP BAR (fixed, stays while content scrolls) ---------------- */}
      <View style={styles.topBar}>
        <Pressable
          onPress={handleBack}
          hitSlop={10}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && { opacity: 0.6 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </Pressable>
        <Text style={styles.topBarTitle}>Profile</Text>
        {/* Spacer keeps the title perfectly centred */}
        <View style={{ width: 36, height: 36 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ---------------- PROFILE HEADER ---------------- */}
        <Pressable
          style={({ pressed }) => [styles.profileRow, pressed && styles.faded]}
          onPress={isLoggedIn ? openEdit : () => router.push("/login")}
          accessibilityRole="button"
          accessibilityLabel={isLoggedIn ? "Edit profile" : "Sign in or sign up"}
        >
          <View style={styles.avatar}>
            {isLoggedIn ? (
              <Text style={styles.avatarInitial}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            ) : (
              <Ionicons name="person" size={26} color={WOW_COLORS.primaryPink} />
            )}
          </View>
          <View style={styles.profileText}>
            <Text style={styles.nameText} numberOfLines={1}>
              {isLoggedIn ? userName : "Sign in / Sign up"}
            </Text>
            <Text style={styles.emailText} numberOfLines={1}>
              {isLoggedIn ? userEmail : "Save businesses and send enquiries"}
            </Text>
            {isLoggedIn && <Text style={styles.editLink}>Edit profile</Text>}
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
        </Pressable>

        {/* ---------------- SHORTCUTS ---------------- */}
        <View style={[styles.block, styles.shortcutRow]}>
          <Shortcut
            icon="heart-outline"
            label="Saved"
            onPress={() => router.push("/saved")}
          />
          <Shortcut
            icon="chatbubbles-outline"
            label="Enquiries"
            onPress={() => setEnquiriesVisible(true)}
          />
          <Shortcut
            icon="star-outline"
            label="Reviews"
            onPress={() => setReviewsVisible(true)}
          />
          <Shortcut
            icon="notifications-outline"
            label="Alerts"
            badge={unreadCount}
            onPress={() => router.push("/notifications")}
          />
        </View>

        {/* ---------------- SETTINGS ---------------- */}
        <View style={styles.block}>
          <MenuItem
            icon="location-outline"
            title="Location"
            value={userLocation.displayName}
            onPress={() => setLocationSheetVisible(true)}
          />
          <Divider />
          <MenuItem
            icon="phone-portrait-outline"
            title="Push notifications"
            right={
              <Switch
                value={pushEnabled}
                onValueChange={setPushEnabled}
                trackColor={{ false: "#E5E7EB", true: WOW_COLORS.primaryPink }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#E5E7EB"
              />
            }
          />
          <Divider />
          <MenuItem
            icon="help-circle-outline"
            title="Help and support"
            onPress={() =>
              Alert.alert(
                "WOW support",
                "Need help or want to contact us?\nEmail: support@womenofwisdom.org\nPhone: +91 44 2836 1000"
              )
            }
          />
          <Divider />
          <MenuItem
            icon="information-circle-outline"
            title="About WOW"
            onPress={() => setAboutVisible(true)}
          />
          {isLoggedIn && (
            <>
              <Divider />
              <MenuItem icon="power-outline" title="Log out" onPress={handleLogout} />
            </>
          )}
        </View>

        <Text style={styles.version}>Version 1.0.0</Text>

        {/* ---------------- SHEETS ---------------- */}
        <BottomSheet
          visible={enquiriesVisible}
          title="My enquiries"
          onClose={() => setEnquiriesVisible(false)}
        >
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            {ENQUIRIES.length === 0 ? (
              <EmptyState
                icon="chatbubbles-outline"
                title="No enquiries yet"
                text="Message a business from its page and their reply will show up here."
              />
            ) : (
              ENQUIRIES.map((e) => {
                const replied = e.status === "Replied";
                return (
                  <View key={e.id} style={styles.listCard}>
                    <View style={styles.listCardTop}>
                      <Text style={styles.listCardTitle} numberOfLines={1}>
                        {e.business}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: replied ? "#DCFCE7" : "#FEF3C7" },
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            { backgroundColor: replied ? "#16A34A" : "#D97706" },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            { color: replied ? "#16A34A" : "#D97706" },
                          ]}
                        >
                          {e.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.listCardMsg}>{e.message}</Text>
                    <Text style={styles.listCardMeta}>Sent {e.when}</Text>
                  </View>
                );
              })
            )}
          </ScrollView>
        </BottomSheet>

        <BottomSheet
          visible={reviewsVisible}
          title="My reviews"
          onClose={() => setReviewsVisible(false)}
        >
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            {REVIEWS.length === 0 ? (
              <EmptyState
                icon="star-outline"
                title="No reviews yet"
                text="Share your experience with a business to help others choose."
              />
            ) : (
              REVIEWS.map((r) => (
                <View key={r.id} style={styles.listCard}>
                  <View style={styles.listCardTop}>
                    <Text style={styles.listCardTitle} numberOfLines={1}>
                      {r.business}
                    </Text>
                    <Stars value={r.rating} />
                  </View>
                  <Text style={styles.listCardMsg}>{r.message}</Text>
                  <Text style={styles.listCardMeta}>Reviewed on {r.when}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </BottomSheet>

        <BottomSheet
          visible={aboutVisible}
          title="About WOW"
          onClose={() => setAboutVisible(false)}
        >
          <View style={styles.sheetContent}>
            <View style={styles.aboutLogo}>
              <Ionicons name="flower" size={30} color={WOW_COLORS.primaryPink} />
            </View>
            <Text style={styles.aboutHeading}>Women of Wisdom (WOW)</Text>
            <Text style={styles.aboutParagraph}>
              WOW is India's community and business discovery network for women
              entrepreneurs, home-based ventures and certified professionals.
            </Text>
            <Text style={styles.aboutParagraph}>
              From beauty and boutiques to education, food and home services —
              discover, support and connect directly with verified women leaders.
            </Text>
            <Text style={styles.aboutVersion}>Version 1.0.0</Text>
          </View>
        </BottomSheet>

        <BottomSheet
          visible={editVisible}
          title="Edit profile"
          onClose={() => setEditVisible(false)}
        >
          <View style={[styles.sheetContent, { gap: 6 }]}>
            <Text style={styles.inputLabel}>Full name</Text>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              style={styles.input}
              placeholder="Your full name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              returnKeyType="next"
            />

            <Text style={[styles.inputLabel, { marginTop: 10 }]}>
              Email address
            </Text>
            <TextInput
              value={emailInput}
              onChangeText={setEmailInput}
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
            />

            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                { marginTop: 18, alignSelf: "stretch" },
                pressed && { opacity: 0.85 },
              ]}
              onPress={saveProfile}
              accessibilityRole="button"
            >
              <Text style={styles.primaryBtnText}>Save changes</Text>
            </Pressable>
          </View>
        </BottomSheet>
      </ScrollView>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const AVATAR = 60;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F3F4F6" },
  container: { paddingBottom: 24 },
  faded: { opacity: 0.6 },

  /* Top bar */
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: WOW_COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topBarTitle: { fontSize: 17, fontWeight: "700", color: WOW_COLORS.primaryText },

  /* Profile header */
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: WOW_COLORS.white,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: WOW_COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { fontSize: 24, fontWeight: "700", color: WOW_COLORS.primaryPink },
  profileText: { flex: 1 },
  nameText: { fontSize: 18, fontWeight: "700", color: WOW_COLORS.primaryText },
  emailText: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  editLink: {
    fontSize: 13,
    fontWeight: "700",
    color: WOW_COLORS.primaryPink,
    marginTop: 4,
  },

  /* Blocks */
  block: { marginTop: 8, backgroundColor: WOW_COLORS.white },

  /* Shortcuts */
  shortcutRow: { flexDirection: "row", paddingVertical: 14 },
  shortcut: { flex: 1, alignItems: "center", gap: 6 },
  shortcutIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  shortcutLabel: { fontSize: 12, color: WOW_COLORS.primaryText },
  badge: {
    position: "absolute",
    top: -2,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: WOW_COLORS.primaryPink,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },

  /* Menu */
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  menuItemPressed: { backgroundColor: "#FAFAFB" },
  menuTitle: { flex: 1, fontSize: 14.5, color: WOW_COLORS.primaryText },
  menuValue: { maxWidth: "45%", fontSize: 13, color: "#6B7280" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginLeft: 51 },
  version: { marginTop: 16, textAlign: "center", fontSize: 12, color: "#9CA3AF" },
  primaryBtn: {
    backgroundColor: WOW_COLORS.primaryPink,
    height: 48,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 14.5, fontWeight: "700" },

  /* Bottom sheet */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: WOW_COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "85%",
  },
  sheetHandle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D1D5DB",
    marginTop: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: WOW_COLORS.primaryText,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  sheetContent: { paddingHorizontal: 20, paddingBottom: 8, paddingTop: 4 },

  /* List cards (enquiries / reviews) */
  listCard: {
    backgroundColor: "#FAFAFB",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EEF0F3",
    marginBottom: 10,
  },
  listCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  listCardTitle: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "700",
    color: WOW_COLORS.primaryText,
  },
  listCardMsg: {
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 19,
    marginBottom: 8,
  },
  listCardMeta: { fontSize: 11.5, color: "#9CA3AF" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11.5, fontWeight: "700" },

  /* Empty state */
  emptyWrap: { alignItems: "center", paddingVertical: 32, paddingHorizontal: 12 },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: WOW_COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: "800",
    color: WOW_COLORS.primaryText,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 19,
  },

  /* About */
  aboutLogo: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: WOW_COLORS.softPink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  aboutHeading: {
    fontSize: 17,
    fontWeight: "800",
    color: WOW_COLORS.primaryText,
    marginBottom: 8,
  },
  aboutParagraph: {
    fontSize: 13.5,
    color: "#4B5563",
    lineHeight: 21,
    marginBottom: 10,
  },
  aboutVersion: { fontSize: 12, color: "#9CA3AF", marginTop: 6 },

  /* Edit profile */
  inputLabel: { fontSize: 13, fontWeight: "700", color: "#374151" },
  input: {
    height: 48,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    fontSize: 14.5,
    color: WOW_COLORS.primaryText,
  },
});