import React from "react";
import { COLORS } from "@/shared/theme/colors";
import ScreenWrapper from "@/shared/components/ScreenWrapper";
import ProfileCard from "@/features/profile/components/ProfileCard";
import LocationBottomSheet from "@/features/business/components/LocationBottomSheet";
import { useLocation } from "@/shared/context/LocationContext";

export default function ProfileRoute() {
  const {
    userLocation,
    selectCityManual,
    detectLocationAgain,
    locationSheetVisible,
    setLocationSheetVisible,
    isLocating,
  } = useLocation();

  return (
    <ScreenWrapper style={{ backgroundColor: COLORS.white }}>
      <ProfileCard />

      <LocationBottomSheet
        visible={locationSheetVisible}
        selectedCity={userLocation.city}
        onSelectCity={selectCityManual}
        onClose={() => setLocationSheetVisible(false)}
        onDetectCurrentLocation={detectLocationAgain}
        isDetecting={isLocating}
      />
    </ScreenWrapper>
  );

}

