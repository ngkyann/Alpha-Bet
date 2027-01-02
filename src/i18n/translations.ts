export type Language = 'vi' | 'en'

export interface Translations {
  htmlLang: Language
  nav: {
    directory: string
    favorites: string
    about: string
    primaryNavLabel: string
  }
  theme: {
    system: string
    light: string
    dark: string
    switchToLight: string
    switchToDark: string
  }
  footer: {
    tagline: string
    copyright: string
  }
  titles: {
    home: string
    favorites: string
    about: string
    notFound: string
    appNotFound: string
    appComingSoon: (name: string) => string
    verify: (name: string) => string
    downloadsUnavailable: string
    install: (name: string) => string
    webUnavailable: string
    launching: (name: string) => string
    webStatus: (name: string) => string
  }
  home: {
    eyebrow: string
    headline: string
    subtitle: string
    activeCount: string
    slotsCount: string
    liveWebCount: string
    searchPlaceholder: string
    searchLabel: string
    clearSearch: string
    filterLabel: string
    filters: {
      all: string
      available: string
      web: string
      android: string
      windows: string
    }
    spotlightEyebrow: string
    spotlightHeading: string
    activeTag: (count: string) => string
    directoryEyebrow: string
    directoryHeading: string
    emptyQuery: (query: string) => string
    emptyFilter: string
    resetFilters: string
  }
  actions: {
    open: string
    download: string
    info: string
    done: string
    infoPage: string
    backToDirectory: string
    backToApp: (name: string) => string
    returnToDirectory: string
    exploreDirectory: string
  }
  status: {
    comingSoon: string
    webLive: string
    liveOnWeb: string
    androidApk: string
    available: string
    checking: string
    liveAndReady: string
    liveAndReadyAt: (id: string) => string
    pendingBuild: string
    notAvailable: string
    pendingUpload: string
    pendingUploadTitle: string
  }
  platforms: {
    web: string
    android: string
    windows: string
    webApp: string
    androidApk: string
    androidPackageDetail: string
    androidVariants: string
    otherVariants: string
    windowsMsiDetail: string
    windowsArchiveDetail: string
    yourDevice: string
    webBrowser: string
    webOrAndroid: string
    webOrWindows: string
    androidDeviceRecommended: string
    onlyTarget: (targets: string) => string
    notYetReleased: string
  }
  descriptions: {
    androidOnly: string
    webOnly: string
    multiPlatform: string
    reservedSlot: string
    versionInEcosystem: (version: string) => string
  }
  sheet: {
    appDetailsAria: (name: string) => string
    closeDetails: string
    applicationEyebrow: string
    roadmapEyebrow: string
    comingSoonBody: (name: string) => string
  }
  labels: {
    version: string
    platforms: string
    webRuntime: string
    recommended: string
    releases: string
    githubReleases: string
    supportedPlatformsAria: string
  }
  verify: {
    notFoundEyebrow: string
    notFoundTitle: string
    notFoundBody: (id: string) => string
    comingSoonBody: string
    infoEyebrow: string
    infoSubtitle: string
    checkingBundle: string
    finePrint: string
  }
  install: {
    eyebrow: string
    unavailableTitle: string
    unavailableBody: string
    subtitle: (version: string) => string
    noPackages: (name: string) => string
    webBannerTitle: string
    webBannerCopy: string
    finePrintPrefix: string
    finePrintFallback: string
  }
  webApp: {
    eyebrow: string
    unavailableTitle: string
    unavailableNativeBody: (name: string) => string
    unavailableGenericBody: string
    openingLabel: (name: string) => string
    checkingLabel: (name: string) => string
    pendingSubtitle: (name: string, id: string) => string
    pendingNotice: (id: string) => string
  }
  about: {
    eyebrow: string
    body: string
    registeredApps: string
    registeredValue: (active: number, total: number) => string
    supportedTargets: string
    adaptiveDisplay: string
    adaptiveDisplayValue: string
    repository: string
    license: string
    licenseValue: string
    githubButton: string
    docsEyebrow: string
    docsTitle: string
    readmeTab: string
    licenseTab: string
  }
  notFound: {
    eyebrow: string
    title: string
    body: string
  }
  sidebar: {
    ariaLabel: string
    installNotesEyebrow: string
    platformMatrixEyebrow: string
    installingTitle: (name: string) => string
    supportedTargetsTitle: string
    androidTitle: string
    androidGuide: string
    windowsMsiTitle: string
    windowsMsiGuide: string
    windowsZipTitle: string
    windowsZipGuide: string
    webBrowserTitle: string
    webMissingGuide: string
    liveInBrowser: string
    pendingBuild: string
    supported: string
    activeEyebrow: string
    switchTitle: string
  }
  releases: {
    latestTag: string
    publishedOn: string
    downloadsCount: (count: string) => string
    showChangelog: string
    hideChangelog: string
    noChangelog: string
    viewRelease: string
    loadingMeta: string
    syncDelayNotice: string
  }
  share: {
    copyLink: string
    copyDownloadLink: string
    copiedLink: string
    copiedDownload: string
    copyFailed: string
    qrButton: string
    qrTitle: (name: string) => string
    qrSubtitle: string
    closeQr: string
  }
  recent: {
    title: string
    clear: string
  }
  error: {
    eyebrow: string
    title: string
    body: string
    reload: string
  }
  command: {
    trigger: string
    placeholder: string
    dialogLabel: string
    empty: string
    groups: {
      apps: string
      navigation: string
      appearance: string
    }
    openWeb: (name: string) => string
    downloadApp: (name: string) => string
    appInfo: (name: string) => string
    themeSystem: string
    themeLight: string
    themeDark: string
    langVi: string
    langEn: string
    accentPrefix: (name: string) => string
    hapticOn: string
    hapticOff: string
    close: string
    hints: string
  }
  accent: {
    label: string
    neptune: string
    sun: string
    mercury: string
    mars: string
    jupiter: string
    saturn: string
    venus: string
    aurora: string
    auroraUnlocked: string
    auroraDisabled: string
  }
  pwa: {
    installApp: string
    commandLabel: string
  }
  trivia: {
    eyebrow: string
    pronunciation: string
  }
  sha256: {
    copyLabel: string
    copied: string
  }
  shareNative: {
    button: string
  }
  directoryView: {
    label: string
    grid: string
    orbit: string
    orbitHint: string
    orbitCenterLabel: string
    switchedGrid: string
    switchedOrbit: string
  }
  favorites: {
    eyebrow: string
    title: string
    subtitle: (shortcut: string) => string
    savedCount: string
    quickSwitchHint: string
    clearAll: string
    clearedToast: string
    emptyTitle: string
    emptyBody: string
    activeEyebrow: string
    activeHeading: string
    upcomingEyebrow: string
    upcomingHeading: string
    save: string
    saved: string
    addAria: (name: string) => string
    removeAria: (name: string) => string
    addedToast: (name: string) => string
    removedToast: (name: string) => string
    switchedFavorites: string
    switchedDirectory: string
  }
  shortcuts: {
    dialogLabel: string
    eyebrow: string
    title: string
    close: string
    groups: {
      navigation: string
      view: string
    }
    items: {
      favoritesToggle: string
      commandPalette: string
      keymap: string
      settings: string
      search: string
      gridView: string
      orbitView: string
      gridArrows: string
      closeModal: string
    }
  }
  settings: {
    button: string
    dialogLabel: string
    eyebrow: string
    title: string
    close: string
    sections: {
      general: string
      appearance: string
      effects: string
      shortcuts: string
      updates: string
    }
    languageLabel: string
    themeLabel: string
    accentLabel: string
    defaultViewLabel: string
    starfieldLabel: string
    starfieldDesc: string
    tiltLabel: string
    tiltDesc: string
    reducedMotionLabel: string
    reducedMotionDesc: string
    hapticLabel: string
    hapticDesc: string
    clearCache: string
    cacheCleared: string
    resetDefaults: string
    defaultsRestored: string
    recordingShortcut: string
    shortcutInvalid: string
    shortcutReserved: (combo: string) => string
    shortcutSaved: (combo: string) => string
    shortcutReset: string
    resetShortcutTitle: string
  }
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    htmlLang: 'en',
    nav: {
      directory: 'Apps',
      favorites: 'Saved',
      about: 'About',
      primaryNavLabel: 'Nav',
    },
    theme: {
      system: 'Auto',
      light: 'Light',
      dark: 'Dark',
      switchToLight: 'Light mode',
      switchToDark: 'Dark mode',
    },
    footer: {
      tagline: 'Alpha ecosystem hub',
      copyright: '© 2026 Alpha-Bet',
    },
    titles: {
      home: 'Alpha-Bet',
      favorites: 'Saved — Alpha-Bet',
      about: 'About — Alpha-Bet',
      notFound: '404 — Alpha-Bet',
      appNotFound: 'Not found — Alpha-Bet',
      appComingSoon: (name) => `${name} — Soon | Alpha-Bet`,
      verify: (name) => `${name} | Alpha-Bet`,
      downloadsUnavailable: 'No downloads — Alpha-Bet',
      install: (name) => `Get ${name} — Alpha-Bet`,
      webUnavailable: 'No Web — Alpha-Bet',
      launching: (name) => `Opening ${name}...`,
      webStatus: (name) => `${name} Web`,
    },
    home: {
      eyebrow: 'ALPHA ECOSYSTEM',
      headline: 'Alpha-Bet',
      subtitle: 'Discover, launch, download.',
      activeCount: 'live',
      slotsCount: 'slots',
      liveWebCount: 'web',
      searchPlaceholder: 'Search...',
      searchLabel: 'Search',
      clearSearch: 'Clear',
      filterLabel: 'Filter',
      filters: {
        all: 'All',
        available: 'Live',
        web: 'Web',
        android: 'Android',
        windows: 'Windows',
      },
      spotlightEyebrow: 'LIVE',
      spotlightHeading: 'Apps',
      activeTag: (count) => `${count}`,
      directoryEyebrow: 'INDEX',
      directoryHeading: 'Alphabet',
      emptyQuery: (query) => `No match for “${query}”.`,
      emptyFilter: 'No matches.',
      resetFilters: 'Reset',
    },
    actions: {
      open: 'Open',
      download: 'Get',
      info: 'Info',
      done: 'Done',
      infoPage: 'Details',
      backToDirectory: 'Apps',
      backToApp: (name) => name,
      returnToDirectory: 'Apps',
      exploreDirectory: 'Apps',
    },
    status: {
      comingSoon: 'Soon',
      webLive: 'Web',
      liveOnWeb: 'Web Live',
      androidApk: 'APK',
      available: 'Live',
      checking: '...',
      liveAndReady: 'Live',
      liveAndReadyAt: (id) => `/app/${id}/`,
      pendingBuild: 'Pending',
      notAvailable: '—',
      pendingUpload: 'Pending',
      pendingUploadTitle: 'No package yet.',
    },
    platforms: {
      web: 'Web',
      android: 'Android',
      windows: 'Windows',
      webApp: 'Web',
      androidApk: 'APK',
      androidPackageDetail: '.apk package',
      androidVariants: 'Other APKs',
      otherVariants: 'ABIs',
      windowsMsiDetail: '.msi installer',
      windowsArchiveDetail: 'Windows package',
      yourDevice: 'This device',
      webBrowser: 'Web',
      webOrAndroid: 'Web · APK',
      webOrWindows: 'Web · Windows',
      androidDeviceRecommended: 'APK',
      onlyTarget: (targets) => targets,
      notYetReleased: 'Soon',
    },
    descriptions: {
      androidOnly: 'Android APK',
      webOnly: 'Web app',
      multiPlatform: 'Web · Android · Windows',
      reservedSlot: 'Reserved slot',
      versionInEcosystem: (version) => `v${version}`,
    },
    sheet: {
      appDetailsAria: (name) => `${name}`,
      closeDetails: 'Close',
      applicationEyebrow: 'APP',
      roadmapEyebrow: 'SOON',
      comingSoonBody: (name) => `${name} is not released yet.`,
    },
    labels: {
      version: 'Version',
      platforms: 'Targets',
      webRuntime: 'Web',
      recommended: 'Best',
      releases: 'Releases',
      githubReleases: 'GitHub',
      supportedPlatformsAria: 'Platforms',
    },
    verify: {
      notFoundEyebrow: '404',
      notFoundTitle: 'Not found',
      notFoundBody: (id) => `No entry “${id}”.`,
      comingSoonBody: 'Not released yet.',
      infoEyebrow: 'INFO',
      infoSubtitle: '',
      checkingBundle: 'Checking...',
      finePrint: 'Official builds only.',
    },
    install: {
      eyebrow: 'DOWNLOADS',
      unavailableTitle: 'Unavailable',
      unavailableBody: 'No packages yet.',
      subtitle: (version) => `v${version}`,
      noPackages: (name) => `No native packages for ${name}.`,
      webBannerTitle: 'Web ready',
      webBannerCopy: 'Open in browser.',
      finePrintPrefix: 'Source: ',
      finePrintFallback: 'Pending release files.',
    },
    webApp: {
      eyebrow: 'WEB',
      unavailableTitle: 'No Web build',
      unavailableNativeBody: (name) => `${name} is native only.`,
      unavailableGenericBody: 'No web runtime.',
      openingLabel: (name) => `Opening ${name}...`,
      checkingLabel: (name) => `Checking ${name}...`,
      pendingSubtitle: (name, id) => `${name} · /app/${id}/ pending.`,
      pendingNotice: (id) => `/app/${id}/ reserved.`,
    },
    about: {
      eyebrow: 'ABOUT',
      body: 'Unified hub for Alpha ecosystem apps (Α–Ω).',
      registeredApps: 'Active',
      registeredValue: (active, total) => `${active} / ${total}`,
      supportedTargets: 'Targets',
      adaptiveDisplay: 'Theme',
      adaptiveDisplayValue: 'Auto · Light · Dark',
      repository: 'Repo',
      license: 'License',
      licenseValue: 'MIT',
      githubButton: 'GitHub',
      docsEyebrow: 'DOCS',
      docsTitle: 'README · LICENSE',
      readmeTab: 'README',
      licenseTab: 'LICENSE',
    },
    notFound: {
      eyebrow: '404',
      title: 'Not found',
      body: 'Unknown route.',
    },
    sidebar: {
      ariaLabel: 'Sidebar',
      installNotesEyebrow: 'NOTES',
      platformMatrixEyebrow: 'TARGETS',
      installingTitle: (name) => `Install ${name}`,
      supportedTargetsTitle: 'Platforms',
      androidTitle: 'Android (.apk)',
      androidGuide: 'Download & install APK.',
      windowsMsiTitle: 'Windows (.msi)',
      windowsMsiGuide: 'Run .msi installer.',
      windowsZipTitle: 'Windows (.zip)',
      windowsZipGuide: 'Extract & run.',
      webBrowserTitle: 'Web',
      webMissingGuide: 'Native only.',
      liveInBrowser: 'Live',
      pendingBuild: 'Pending',
      supported: 'Yes',
      activeEyebrow: 'ECOSYSTEM',
      switchTitle: 'Apps',
    },
    releases: {
      latestTag: 'Latest',
      publishedOn: 'Date',
      downloadsCount: (count) => `${count}↓`,
      showChangelog: 'Notes',
      hideChangelog: 'Hide notes',
      noChangelog: 'No notes.',
      viewRelease: 'GitHub',
      loadingMeta: 'Loading...',
      syncDelayNotice: 'Sync 00:00 UTC · May lag up to 1 day',
    },
    share: {
      copyLink: 'Copy',
      copyDownloadLink: 'URL',
      copiedLink: 'Copied.',
      copiedDownload: 'URL copied.',
      copyFailed: 'Copy failed.',
      qrButton: 'QR',
      qrTitle: (name) => `${name} APK`,
      qrSubtitle: 'Scan on Android.',
      closeQr: 'Close',
    },
    recent: {
      title: 'Recent',
      clear: 'Clear',
    },
    error: {
      eyebrow: 'ERROR',
      title: 'Crashed',
      body: 'Reload to recover.',
      reload: 'Reload',
    },
    command: {
      trigger: 'Commands',
      placeholder: 'Search...',
      dialogLabel: 'Commands',
      empty: 'No results.',
      groups: {
        apps: 'Apps',
        navigation: 'Go',
        appearance: 'Look',
      },
      openWeb: (name) => `${name} Web`,
      downloadApp: (name) => `Get ${name}`,
      appInfo: (name) => `${name} Info`,
      themeSystem: 'Theme: Auto',
      themeLight: 'Theme: Light',
      themeDark: 'Theme: Dark',
      langVi: 'Lang: VI',
      langEn: 'Lang: EN',
      accentPrefix: (name) => name,
      hapticOn: 'Haptics: On',
      hapticOff: 'Haptics: Off',
      close: 'Close',
      hints: '↑↓ · Enter · Esc',
    },
    accent: {
      label: 'Planet',
      neptune: 'Neptune',
      sun: 'Sun',
      mercury: 'Mercury',
      mars: 'Mars',
      jupiter: 'Jupiter',
      saturn: 'Saturn',
      venus: 'Venus',
      aurora: 'Aurora',
      auroraUnlocked: 'Aurora ON',
      auroraDisabled: 'Neptune',
    },
    pwa: {
      installApp: 'Install',
      commandLabel: 'Install App',
    },
    trivia: {
      eyebrow: 'GREEK',
      pronunciation: 'Read',
    },
    sha256: {
      copyLabel: 'Copy SHA-256',
      copied: 'SHA-256 copied.',
    },
    shareNative: {
      button: 'Share',
    },
    directoryView: {
      label: 'View',
      grid: 'Grid',
      orbit: 'Orbit',
      orbitHint: 'Drag · Hold core · Click',
      orbitCenterLabel: 'Alpha-Bet',
      switchedGrid: 'Grid',
      switchedOrbit: 'Orbit',
    },
    favorites: {
      eyebrow: 'SAVED',
      title: 'Saved',
      subtitle: (shortcut) => `${shortcut} to toggle.`,
      savedCount: 'saved',
      quickSwitchHint: 'toggle',
      clearAll: 'Clear',
      clearedToast: 'Cleared.',
      emptyTitle: 'Empty',
      emptyBody: 'Star apps to pin here.',
      activeEyebrow: 'LIVE',
      activeHeading: 'Apps',
      upcomingEyebrow: 'SOON',
      upcomingHeading: 'Slots',
      save: 'Save',
      saved: 'Saved',
      addAria: (name) => `Save ${name}`,
      removeAria: (name) => `Unsave ${name}`,
      addedToast: (name) => `Saved ${name}`,
      removedToast: (name) => `Removed ${name}`,
      switchedFavorites: 'Saved',
      switchedDirectory: 'Apps',
    },
    shortcuts: {
      dialogLabel: 'Keys',
      eyebrow: 'KEYS',
      title: 'Shortcuts',
      close: 'Close',
      groups: {
        navigation: 'Nav',
        view: 'View',
      },
      items: {
        favoritesToggle: 'Apps ↔ Saved',
        commandPalette: 'Commands',
        keymap: 'Shortcuts',
        settings: 'Settings',
        search: 'Search',
        gridView: 'Grid',
        orbitView: 'Orbit',
        gridArrows: 'Move',
        closeModal: 'Close',
      },
    },
    settings: {
      button: 'Settings',
      dialogLabel: 'Settings',
      eyebrow: 'PREFS',
      title: 'Settings',
      close: 'Close',
      sections: {
        general: 'General',
        appearance: 'Style',
        effects: 'Motion',
        shortcuts: 'Keys',
        updates: 'Data',
      },
      languageLabel: 'Lang',
      themeLabel: 'Theme',
      accentLabel: 'Accent',
      defaultViewLabel: 'View',
      starfieldLabel: 'Stars',
      starfieldDesc: 'Parallax sky',
      tiltLabel: '3D Tilt',
      tiltDesc: 'Card glare',
      reducedMotionLabel: 'Calm',
      reducedMotionDesc: 'Less motion',
      hapticLabel: 'Haptics',
      hapticDesc: 'Tap vibrate',
      clearCache: 'Clear cache',
      cacheCleared: 'Cleared.',
      resetDefaults: 'Reset',
      defaultsRestored: 'Reset.',
      recordingShortcut: 'Press key...',
      shortcutInvalid: 'Use Ctrl/Alt + key.',
      shortcutReserved: (combo) => `${combo} taken.`,
      shortcutSaved: (combo) => `${combo}`,
      shortcutReset: 'Ctrl+B',
      resetShortcutTitle: 'Reset (Ctrl+B)',
    },
  },
  vi: {
    htmlLang: 'vi',
    nav: {
      directory: 'Ứng dụng',
      favorites: 'Đã lưu',
      about: 'Giới thiệu',
      primaryNavLabel: 'Điều hướng',
    },
    theme: {
      system: 'Tự động',
      light: 'Sáng',
      dark: 'Tối',
      switchToLight: 'Chế độ sáng',
      switchToDark: 'Chế độ tối',
    },
    footer: {
      tagline: 'Trung tâm Alpha',
      copyright: '© 2026 Alpha-Bet',
    },
    titles: {
      home: 'Alpha-Bet',
      favorites: 'Đã lưu — Alpha-Bet',
      about: 'Giới thiệu — Alpha-Bet',
      notFound: '404 — Alpha-Bet',
      appNotFound: 'Không thấy — Alpha-Bet',
      appComingSoon: (name) => `${name} — Sắp có | Alpha-Bet`,
      verify: (name) => `${name} | Alpha-Bet`,
      downloadsUnavailable: 'Chưa có bản tải — Alpha-Bet',
      install: (name) => `Tải ${name} — Alpha-Bet`,
      webUnavailable: 'Chưa có Web — Alpha-Bet',
      launching: (name) => `Mở ${name}...`,
      webStatus: (name) => `${name} Web`,
    },
    home: {
      eyebrow: 'HỆ SINH THÁI ALPHA',
      headline: 'Alpha-Bet',
      subtitle: 'Khám phá, mở, tải.',
      activeCount: 'chạy',
      slotsCount: 'mục',
      liveWebCount: 'web',
      searchPlaceholder: 'Tìm...',
      searchLabel: 'Tìm',
      clearSearch: 'Xóa',
      filterLabel: 'Lọc',
      filters: {
        all: 'Tất cả',
        available: 'Có',
        web: 'Web',
        android: 'Android',
        windows: 'Windows',
      },
      spotlightEyebrow: 'SẴN SÀNG',
      spotlightHeading: 'Ứng dụng',
      activeTag: (count) => `${count}`,
      directoryEyebrow: 'DANH MỤC',
      directoryHeading: 'Bảng chữ cái',
      emptyQuery: (query) => `Không thấy “${query}”.`,
      emptyFilter: 'Trống.',
      resetFilters: 'Đặt lại',
    },
    actions: {
      open: 'Mở',
      download: 'Tải',
      info: 'Chi tiết',
      done: 'Xong',
      infoPage: 'Chi tiết',
      backToDirectory: 'Ứng dụng',
      backToApp: (name) => name,
      returnToDirectory: 'Ứng dụng',
      exploreDirectory: 'Ứng dụng',
    },
    status: {
      comingSoon: 'Sắp có',
      webLive: 'Web',
      liveOnWeb: 'Web trực tuyến',
      androidApk: 'APK',
      available: 'Có',
      checking: '...',
      liveAndReady: 'Sẵn sàng',
      liveAndReadyAt: (id) => `/app/${id}/`,
      pendingBuild: 'Chờ',
      notAvailable: '—',
      pendingUpload: 'Chờ',
      pendingUploadTitle: 'Chưa có tệp.',
    },
    platforms: {
      web: 'Web',
      android: 'Android',
      windows: 'Windows',
      webApp: 'Web',
      androidApk: 'APK',
      androidPackageDetail: 'Gói .apk',
      androidVariants: 'APK khác',
      otherVariants: 'ABI',
      windowsMsiDetail: 'Bộ cài .msi',
      windowsArchiveDetail: 'Gói Windows',
      yourDevice: 'Máy này',
      webBrowser: 'Web',
      webOrAndroid: 'Web · APK',
      webOrWindows: 'Web · Windows',
      androidDeviceRecommended: 'APK',
      onlyTarget: (targets) => targets,
      notYetReleased: 'Sắp có',
    },
    descriptions: {
      androidOnly: 'Android APK',
      webOnly: 'Ứng dụng Web',
      multiPlatform: 'Web · Android · Windows',
      reservedSlot: 'Chỗ trống',
      versionInEcosystem: (version) => `v${version}`,
    },
    sheet: {
      appDetailsAria: (name) => `${name}`,
      closeDetails: 'Đóng',
      applicationEyebrow: 'ỨNG DỤNG',
      roadmapEyebrow: 'SẮP CÓ',
      comingSoonBody: (name) => `${name} chưa phát hành.`,
    },
    labels: {
      version: 'Bản',
      platforms: 'Nền tảng',
      webRuntime: 'Web',
      recommended: 'Gợi ý',
      releases: 'Phát hành',
      githubReleases: 'GitHub',
      supportedPlatformsAria: 'Nền tảng',
    },
    verify: {
      notFoundEyebrow: '404',
      notFoundTitle: 'Không thấy',
      notFoundBody: (id) => `Không có “${id}”.`,
      comingSoonBody: 'Chưa phát hành.',
      infoEyebrow: 'CHI TIẾT',
      infoSubtitle: '',
      checkingBundle: 'Đang kiểm...',
      finePrint: 'Chỉ bản chính thức.',
    },
    install: {
      eyebrow: 'TẢI VỀ',
      unavailableTitle: 'Chưa có',
      unavailableBody: 'Chưa có gói tải.',
      subtitle: (version) => `v${version}`,
      noPackages: (name) => `Chưa có gói cho ${name}.`,
      webBannerTitle: 'Có Web',
      webBannerCopy: 'Mở ngay.',
      finePrintPrefix: 'Nguồn: ',
      finePrintFallback: 'Chờ tệp phát hành.',
    },
    webApp: {
      eyebrow: 'WEB',
      unavailableTitle: 'Chưa có Web',
      unavailableNativeBody: (name) => `${name} chỉ có bản cài.`,
      unavailableGenericBody: 'Không hỗ trợ Web.',
      openingLabel: (name) => `Mở ${name}...`,
      checkingLabel: (name) => `Kiểm tra ${name}...`,
      pendingSubtitle: (name, id) => `${name} · chờ /app/${id}/.`,
      pendingNotice: (id) => `Giữ chỗ /app/${id}/.`,
    },
    about: {
      eyebrow: 'GIỚI THIỆU',
      body: 'Trung tâm ứng dụng Alpha (Α–Ω).',
      registeredApps: 'Hoạt động',
      registeredValue: (active, total) => `${active} / ${total}`,
      supportedTargets: 'Nền tảng',
      adaptiveDisplay: 'Giao diện',
      adaptiveDisplayValue: 'Tự động · Sáng · Tối',
      repository: 'Mã nguồn',
      license: 'Giấy phép',
      licenseValue: 'MIT',
      githubButton: 'GitHub',
      docsEyebrow: 'TÀI LIỆU',
      docsTitle: 'README · LICENSE',
      readmeTab: 'README',
      licenseTab: 'LICENSE',
    },
    notFound: {
      eyebrow: '404',
      title: 'Không thấy',
      body: 'Sai đường dẫn.',
    },
    sidebar: {
      ariaLabel: 'Thanh bên',
      installNotesEyebrow: 'LƯU Ý',
      platformMatrixEyebrow: 'NỀN TẢNG',
      installingTitle: (name) => `Cài ${name}`,
      supportedTargetsTitle: 'Hỗ trợ',
      androidTitle: 'Android (.apk)',
      androidGuide: 'Tải & cài APK.',
      windowsMsiTitle: 'Windows (.msi)',
      windowsMsiGuide: 'Chạy tệp .msi.',
      windowsZipTitle: 'Windows (.zip)',
      windowsZipGuide: 'Giải nén & chạy.',
      webBrowserTitle: 'Web',
      webMissingGuide: 'Chỉ bản cài.',
      liveInBrowser: 'Sẵn sàng',
      pendingBuild: 'Chờ',
      supported: 'Có',
      activeEyebrow: 'HỆ SINH THÁI',
      switchTitle: 'Ứng dụng',
    },
    releases: {
      latestTag: 'Mới nhất',
      publishedOn: 'Ngày',
      downloadsCount: (count) => `${count}↓`,
      showChangelog: 'Ghi chú',
      hideChangelog: 'Ẩn',
      noChangelog: 'Trống.',
      viewRelease: 'GitHub',
      loadingMeta: 'Đang tải...',
      syncDelayNotice: 'Đồng bộ 00:00 UTC · Có thể trễ 1 ngày',
    },
    share: {
      copyLink: 'Chép',
      copyDownloadLink: 'URL',
      copiedLink: 'Đã chép.',
      copiedDownload: 'Đã chép URL.',
      copyFailed: 'Lỗi chép.',
      qrButton: 'QR',
      qrTitle: (name) => `${name} APK`,
      qrSubtitle: 'Quét bằng Android.',
      closeQr: 'Đóng',
    },
    recent: {
      title: 'Gần đây',
      clear: 'Xóa',
    },
    error: {
      eyebrow: 'LỖI',
      title: 'Sự cố',
      body: 'Tải lại trang.',
      reload: 'Tải lại',
    },
    command: {
      trigger: 'Lệnh',
      placeholder: 'Tìm...',
      dialogLabel: 'Lệnh',
      empty: 'Trống.',
      groups: {
        apps: 'Ứng dụng',
        navigation: 'Đi',
        appearance: 'Giao diện',
      },
      openWeb: (name) => `${name} Web`,
      downloadApp: (name) => `Tải ${name}`,
      appInfo: (name) => `${name} chi tiết`,
      themeSystem: 'Giao diện: Tự động',
      themeLight: 'Giao diện: Sáng',
      themeDark: 'Giao diện: Tối',
      langVi: 'Ngôn ngữ: VI',
      langEn: 'Ngôn ngữ: EN',
      accentPrefix: (name) => name,
      hapticOn: 'Rung: Bật',
      hapticOff: 'Rung: Tắt',
      close: 'Đóng',
      hints: '↑↓ · Enter · Esc',
    },
    accent: {
      label: 'Hành tinh',
      neptune: 'Hải Vương',
      sun: 'Mặt trời',
      mercury: 'Thủy tinh',
      mars: 'Hỏa tinh',
      jupiter: 'Mộc tinh',
      saturn: 'Thổ tinh',
      venus: 'Kim tinh',
      aurora: 'Cực quang',
      auroraUnlocked: 'Cực quang BẬT',
      auroraDisabled: 'Hải Vương',
    },
    pwa: {
      installApp: 'Cài',
      commandLabel: 'Cài ứng dụng',
    },
    trivia: {
      eyebrow: 'HY LẠP',
      pronunciation: 'Đọc',
    },
    sha256: {
      copyLabel: 'Chép SHA-256',
      copied: 'Đã chép SHA-256.',
    },
    shareNative: {
      button: 'Chia sẻ',
    },
    directoryView: {
      label: 'Xem',
      grid: 'Lưới',
      orbit: 'Quỹ đạo',
      orbitHint: 'Kéo · Giữ tâm · Chạm',
      orbitCenterLabel: 'Alpha-Bet',
      switchedGrid: 'Lưới',
      switchedOrbit: 'Quỹ đạo',
    },
    favorites: {
      eyebrow: 'ĐÃ LƯU',
      title: 'Đã lưu',
      subtitle: (shortcut) => `${shortcut} để đổi nhanh.`,
      savedCount: 'lưu',
      quickSwitchHint: 'đổi',
      clearAll: 'Xóa',
      clearedToast: 'Đã xóa.',
      emptyTitle: 'Trống',
      emptyBody: 'Bấm sao để ghim.',
      activeEyebrow: 'SẴN SÀNG',
      activeHeading: 'Ứng dụng',
      upcomingEyebrow: 'SẮP CÓ',
      upcomingHeading: 'Chữ cái',
      save: 'Lưu',
      saved: 'Đã lưu',
      addAria: (name) => `Lưu ${name}`,
      removeAria: (name) => `Bỏ lưu ${name}`,
      addedToast: (name) => `Đã lưu ${name}`,
      removedToast: (name) => `Đã bỏ ${name}`,
      switchedFavorites: 'Đã lưu',
      switchedDirectory: 'Ứng dụng',
    },
    shortcuts: {
      dialogLabel: 'Phím',
      eyebrow: 'PHÍM',
      title: 'Phím tắt',
      close: 'Đóng',
      groups: {
        navigation: 'Đi',
        view: 'Xem',
      },
      items: {
        favoritesToggle: 'Ứng dụng ↔ Đã lưu',
        commandPalette: 'Lệnh',
        keymap: 'Phím tắt',
        settings: 'Cài đặt',
        search: 'Tìm',
        gridView: 'Lưới',
        orbitView: 'Quỹ đạo',
        gridArrows: 'Di chuyển',
        closeModal: 'Đóng',
      },
    },
    settings: {
      button: 'Cài đặt',
      dialogLabel: 'Cài đặt',
      eyebrow: 'TÙY CHỈNH',
      title: 'Cài đặt',
      close: 'Đóng',
      sections: {
        general: 'Chung',
        appearance: 'Kiểu',
        effects: 'Hiệu ứng',
        shortcuts: 'Phím',
        updates: 'Dữ liệu',
      },
      languageLabel: 'Ngôn ngữ',
      themeLabel: 'Giao diện',
      accentLabel: 'Màu',
      defaultViewLabel: 'Xem',
      starfieldLabel: 'Nền sao',
      starfieldDesc: 'Chiều sâu động',
      tiltLabel: 'Nghiêng 3D',
      tiltDesc: 'Ánh sáng thẻ',
      reducedMotionLabel: 'Nhẹ',
      reducedMotionDesc: 'Giảm động',
      hapticLabel: 'Rung',
      hapticDesc: 'Khi chạm',
      clearCache: 'Xóa bộ nhớ',
      cacheCleared: 'Đã xóa.',
      resetDefaults: 'Đặt lại',
      defaultsRestored: 'Đã đặt lại.',
      recordingShortcut: 'Nhấn phím...',
      shortcutInvalid: 'Dùng Ctrl/Alt + phím.',
      shortcutReserved: (combo) => `${combo} đã dùng.`,
      shortcutSaved: (combo) => `${combo}`,
      shortcutReset: 'Ctrl+B',
      resetShortcutTitle: 'Đặt lại (Ctrl+B)',
    },
  },
}
