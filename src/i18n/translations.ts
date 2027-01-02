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
    openAlpha: string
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
    indigo: string
    gold: string
    cyan: string
    violet: string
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
      directory: 'Directory',
      favorites: 'Favorites',
      about: 'About',
      primaryNavLabel: 'Primary navigation',
    },
    theme: {
      system: 'System',
      light: 'Light',
      dark: 'Dark',
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
    },
    footer: {
      tagline: 'Central hub for discovering, opening, and downloading applications in the Alpha ecosystem.',
      copyright: '© 2026 Alpha-Bet',
    },
    titles: {
      home: 'Alpha-Bet — Application Directory',
      favorites: 'Favorites — Alpha-Bet',
      about: 'About — Alpha-Bet',
      notFound: 'Page not found — Alpha-Bet',
      appNotFound: 'Application not found — Alpha-Bet',
      appComingSoon: (name) => `${name} — Coming soon | Alpha-Bet`,
      verify: (name) => `${name} — Info | Alpha-Bet`,
      downloadsUnavailable: 'Downloads unavailable — Alpha-Bet',
      install: (name) => `${name} Downloads — Alpha-Bet`,
      webUnavailable: 'Web version unavailable — Alpha-Bet',
      launching: (name) => `Launching ${name} — Alpha-Bet`,
      webStatus: (name) => `${name} Web Status — Alpha-Bet`,
    },
    home: {
      eyebrow: 'THE ALPHA ECOSYSTEM',
      headline: 'Explore the Greek alphabet',
      subtitle: 'Discover, open, and download applications across the Alpha ecosystem from one unified hub.',
      activeCount: 'active',
      slotsCount: 'directory slots',
      liveWebCount: 'live web',
      searchPlaceholder: 'Search apps, Greek letters, or platforms...',
      searchLabel: 'Search applications',
      clearSearch: 'Clear search',
      filterLabel: 'Filter applications',
      filters: {
        all: 'All',
        available: 'Available',
        web: 'Web',
        android: 'Android',
        windows: 'Windows',
      },
      spotlightEyebrow: 'READY TO ACCESS',
      spotlightHeading: 'Available applications',
      activeTag: (count) => `${count} active`,
      directoryEyebrow: 'DISCOVER',
      directoryHeading: 'Application directory',
      emptyQuery: (query) => `No applications matched “${query}”.`,
      emptyFilter: 'No applications match the selected filter.',
      resetFilters: 'Reset filters',
    },
    actions: {
      open: 'Open',
      download: 'Download',
      info: 'Info',
      done: 'Done',
      infoPage: 'Info page',
      backToDirectory: 'Back to directory',
      backToApp: (name) => `Back to ${name}`,
      returnToDirectory: 'Return to directory',
      exploreDirectory: 'Explore directory',
      openAlpha: 'Open Alpha',
    },
    status: {
      comingSoon: 'Coming soon',
      webLive: 'Web Live',
      liveOnWeb: 'Live on Web',
      androidApk: 'Android APK',
      available: 'Available',
      checking: 'Checking...',
      liveAndReady: 'Live & ready',
      liveAndReadyAt: (id) => `Live & ready at /app/${id}/`,
      pendingBuild: 'Build pending',
      notAvailable: 'Not available',
      pendingUpload: 'Pending upload',
      pendingUploadTitle: 'Release package has not been uploaded yet.',
    },
    platforms: {
      web: 'Web',
      android: 'Android',
      windows: 'Windows',
      webApp: 'Web App',
      androidApk: 'Android APK',
      androidPackageDetail: 'Android application package (.apk)',
      androidVariants: 'Other Android APK architectures',
      otherVariants: 'Other APKs',
      windowsMsiDetail: 'Windows x64 installer (.msi)',
      windowsArchiveDetail: 'Windows desktop installer / archive',
      yourDevice: 'Your device',
      webBrowser: 'Web browser',
      webOrAndroid: 'Web or Android APK',
      webOrWindows: 'Web or Windows',
      androidDeviceRecommended: 'Android APK (your device)',
      onlyTarget: (targets) => `${targets} only`,
      notYetReleased: 'Not yet released',
    },
    descriptions: {
      androidOnly: 'Android application package (.apk) in the Alpha ecosystem.',
      webOnly: 'Web application in the Alpha ecosystem.',
      multiPlatform: 'Multi-platform application in the Alpha ecosystem.',
      reservedSlot: 'This slot in the Greek alphabet directory is reserved for a future release.',
      versionInEcosystem: (version) => `Version ${version} in the Alpha ecosystem.`,
    },
    sheet: {
      appDetailsAria: (name) => `${name} application details`,
      closeDetails: 'Close details',
      applicationEyebrow: 'APPLICATION',
      roadmapEyebrow: 'ROADMAP SLOT',
      comingSoonBody: (name) =>
        `${name} has not been released yet. All 24 Greek alphabet slots are mapped in the directory so upcoming tools drop right into place as they launch.`,
    },
    labels: {
      version: 'Version',
      platforms: 'Platforms',
      webRuntime: 'Web Runtime',
      recommended: 'Recommended',
      releases: 'Releases',
      githubReleases: 'GitHub Releases',
      supportedPlatformsAria: 'Supported platforms',
    },
    verify: {
      notFoundEyebrow: 'NOT FOUND',
      notFoundTitle: 'Application not found',
      notFoundBody: (id) => `No entry in the Alpha-Bet directory matches “${id}”.`,
      comingSoonBody:
        'This application has not been released yet. Explore active applications in the panel beside or return to the full directory.',
      infoEyebrow: 'APPLICATION INFO',
      infoSubtitle: 'Review supported platforms and launch or download this application.',
      checkingBundle: 'Checking web bundle...',
      finePrint:
        'Only officially registered builds appear here. You can return to the Alpha-Bet directory at any time.',
    },
    install: {
      eyebrow: 'DOWNLOAD CENTER',
      unavailableTitle: 'Downloads unavailable',
      unavailableBody: 'No downloadable packages are published for this entry yet.',
      subtitle: (version) => `Release v${version} · Official installers & packages`,
      noPackages: (name) => `No native desktop or mobile packages are configured for ${name}.`,
      webBannerTitle: 'Run immediately in your browser',
      webBannerCopy: 'No installation needed — the web build is live.',
      finePrintPrefix: 'Official installers and packages are served directly from ',
      finePrintFallback:
        'Download links automatically activate as soon as release packages are attached to the release directory.',
    },
    webApp: {
      eyebrow: 'WEB APPLICATION',
      unavailableTitle: 'Web version unavailable',
      unavailableNativeBody: (name) =>
        `${name} currently ships as a native package without a web runtime.`,
      unavailableGenericBody: 'This application does not currently provide a web runtime.',
      openingLabel: (name) => `Opening ${name} web workspace...`,
      checkingLabel: (name) => `Checking ${name} web bundle...`,
      pendingSubtitle: (name, id) =>
        `The web build for ${name} has not been published to /app/${id}/ yet.`,
      pendingNotice: (id) =>
        `Route /app/${id}/ is reserved and waiting for the web build artifacts.`,
    },
    about: {
      eyebrow: 'ABOUT THE PROJECT',
      body: 'A central hub for discovering, opening, and downloading applications across the Alpha ecosystem. Every entry maps to a slot in the 24-letter Greek alphabet so web apps and cross-platform packages stay organized in one place.',
      registeredApps: 'Registered applications',
      registeredValue: (active, total) => `${active} of ${total} letters active`,
      supportedTargets: 'Supported targets',
      adaptiveDisplay: 'Adaptive display',
      adaptiveDisplayValue: 'System, Light & Dark modes',
      repository: 'Repository',
      license: 'License',
      licenseValue: 'MIT License',
      githubButton: 'GitHub Repo',
      docsEyebrow: 'DOCUMENTATION',
      docsTitle: 'README & License',
      readmeTab: 'README',
      licenseTab: 'LICENSE',
    },
    notFound: {
      eyebrow: '404 · NOT FOUND',
      title: "This page doesn't exist.",
      body: 'The route you requested could not be found in Alpha-Bet.',
    },
    sidebar: {
      ariaLabel: 'Ecosystem details',
      installNotesEyebrow: 'INSTALL NOTES',
      platformMatrixEyebrow: 'PLATFORM MATRIX',
      installingTitle: (name) => `Installing ${name}`,
      supportedTargetsTitle: 'Supported targets',
      androidTitle: 'Android (.apk)',
      androidGuide: 'Download the APK file and allow package installation on your device.',
      windowsMsiTitle: 'Windows (.msi)',
      windowsMsiGuide: 'Download and run the Windows x64 .msi installer to set up the desktop app.',
      windowsZipTitle: 'Windows (.zip)',
      windowsZipGuide: 'Extract the archive to a local folder and launch the executable.',
      webBrowserTitle: 'Web browser',
      webMissingGuide: 'Not yet released for web browsers — use a native build instead.',
      liveInBrowser: 'Live in browser',
      pendingBuild: 'Pending build',
      supported: 'Supported',
      activeEyebrow: 'ACTIVE IN ALPHA-BET',
      switchTitle: 'Switch application',
    },
    releases: {
      latestTag: 'Latest release',
      publishedOn: 'Published',
      downloadsCount: (count) => `${count} downloads`,
      showChangelog: 'Show release notes',
      hideChangelog: 'Hide release notes',
      noChangelog: 'No release notes provided for this build.',
      viewRelease: 'View on GitHub',
      loadingMeta: 'Fetching release details...',
      syncDelayNotice:
        'Versions and packages sync automatically once a day (00:00 UTC) and may be delayed by up to 1 day or differ from the latest release.',
    },
    share: {
      copyLink: 'Copy link',
      copyDownloadLink: 'Copy URL',
      copiedLink: 'Page link copied to clipboard.',
      copiedDownload: 'Download URL copied to clipboard.',
      copyFailed: 'Could not copy link automatically.',
      qrButton: 'QR code',
      qrTitle: (name) => `Scan to download ${name}`,
      qrSubtitle: 'Open your Android camera to scan and download the APK directly.',
      closeQr: 'Close QR code',
    },
    recent: {
      title: 'Recently opened',
      clear: 'Clear',
    },
    error: {
      eyebrow: 'RUNTIME ERROR',
      title: 'Something went wrong',
      body: 'An unexpected error interrupted this screen. Reload the page to restore Alpha-Bet.',
      reload: 'Reload page',
    },
    command: {
      trigger: 'Commands',
      placeholder: 'Type an app, theme, language, or accent...',
      dialogLabel: 'Command palette',
      empty: 'No matching commands found.',
      groups: {
        apps: 'Applications',
        navigation: 'Navigation',
        appearance: 'Appearance & Feel',
      },
      openWeb: (name) => `Open ${name} Web`,
      downloadApp: (name) => `Download ${name}`,
      appInfo: (name) => `${name} info`,
      themeSystem: 'Theme: System',
      themeLight: 'Theme: Light',
      themeDark: 'Theme: Dark',
      langVi: 'Language: Tiếng Việt (VI)',
      langEn: 'Language: English (EN)',
      accentPrefix: (name) => `Accent: ${name}`,
      hapticOn: 'Haptics: Enabled',
      hapticOff: 'Haptics: Disabled',
      close: 'Close commands',
      hints: '↑↓ Navigate · Enter Run · Esc Close',
    },
    accent: {
      label: 'Accent color',
      indigo: 'Indigo',
      gold: 'Sunset Gold',
      cyan: 'Cyan',
      violet: 'Violet',
      aurora: 'Aurora Rainbow',
      auroraUnlocked: 'Aurora mode unlocked!',
      auroraDisabled: 'Switched back to Indigo.',
    },
    pwa: {
      installApp: 'Install app',
      commandLabel: 'Install Alpha-Bet App (PWA)',
    },
    trivia: {
      eyebrow: 'GREEK ALPHABET NOTE',
      pronunciation: 'Read as',
    },
    sha256: {
      copyLabel: 'Copy SHA-256 checksum',
      copied: 'SHA-256 checksum copied.',
    },
    shareNative: {
      button: 'Share',
    },
    directoryView: {
      label: 'Directory view mode',
      grid: 'Grid',
      orbit: 'Orbit',
      orbitHint: 'Continuous orbit. Drag to spin, hold center for warp, click any letter to open.',
      orbitCenterLabel: 'Alpha-Bet hub',
      switchedGrid: 'Switched to Grid view.',
      switchedOrbit: 'Switched to Orbit view.',
    },
    favorites: {
      eyebrow: 'SAVED COLLECTION',
      title: 'Favorites',
      subtitle: (shortcut) =>
        `Keep your go-to apps in one dedicated space. Press ${shortcut} anytime to switch quickly.`,
      savedCount: 'saved',
      quickSwitchHint: 'quick toggle',
      clearAll: 'Clear all',
      clearedToast: 'Cleared all favorites.',
      emptyTitle: 'No favorites yet',
      emptyBody: 'Star any application or upcoming Greek letter to pin it right here.',
      activeEyebrow: 'READY TO OPEN',
      activeHeading: 'Saved applications',
      upcomingEyebrow: 'BOOKMARKED LETTERS',
      upcomingHeading: 'Upcoming slots',
      save: 'Save',
      saved: 'Saved',
      addAria: (name) => `Add ${name} to favorites`,
      removeAria: (name) => `Remove ${name} from favorites`,
      addedToast: (name) => `Added ${name} to Favorites.`,
      removedToast: (name) => `Removed ${name} from Favorites.`,
      switchedFavorites: 'Opened Favorites.',
      switchedDirectory: 'Back to Directory.',
    },
    shortcuts: {
      dialogLabel: 'Keyboard shortcuts',
      eyebrow: 'KEYMAP',
      title: 'Keyboard Shortcuts',
      close: 'Close shortcuts',
      groups: {
        navigation: 'Navigation & Actions',
        view: 'Directory & Layout',
      },
      items: {
        favoritesToggle: 'Directory ↔ Favorites',
        commandPalette: 'Command Palette',
        keymap: 'Shortcut Keymap',
        settings: 'Open Settings',
        search: 'Focus Search',
        gridView: 'Switch to Grid view',
        orbitView: 'Switch to Orbit view',
        gridArrows: 'Navigate grid letters',
        closeModal: 'Close dialog / clear search',
      },
    },
    settings: {
      button: 'Settings',
      dialogLabel: 'Application settings',
      eyebrow: 'PREFERENCES',
      title: 'Settings',
      close: 'Close settings',
      sections: {
        general: 'Language & Display',
        appearance: 'Colors & Layout',
        effects: 'Effects & Motion',
        shortcuts: 'Shortcuts',
        updates: 'Data & Sync',
      },
      languageLabel: 'Language',
      themeLabel: 'Theme',
      accentLabel: 'Accent color',
      defaultViewLabel: 'Directory view',
      starfieldLabel: 'Starfield background',
      starfieldDesc: 'Subtle parallax stars behind the interface.',
      tiltLabel: '3D card tilt',
      tiltDesc: 'Gentle tilt and cursor glare on desktop cards.',
      reducedMotionLabel: 'Reduce motion',
      reducedMotionDesc: 'Minimize animations and pause orbit auto-spin.',
      hapticLabel: 'Haptic feedback',
      hapticDesc: 'Subtle vibration when tapping controls on mobile.',
      clearCache: 'Clear cache & recent',
      cacheCleared: 'Cleared release cache and recent history.',
      resetDefaults: 'Reset defaults',
      defaultsRestored: 'Restored default settings.',
      recordingShortcut: 'Press shortcut combo...',
      shortcutInvalid: 'Use Ctrl or Alt with a key (e.g. Ctrl+B or Alt+F).',
      shortcutReserved: (combo) => `${combo} is reserved by another shortcut.`,
      shortcutSaved: (combo) => `Saved shortcut: ${combo}`,
      shortcutReset: 'Reset toggle shortcut to Ctrl+B.',
      resetShortcutTitle: 'Reset shortcut to default (Ctrl+B)',
    },
  },
  vi: {
    htmlLang: 'vi',
    nav: {
      directory: 'Danh mục',
      favorites: 'Yêu thích',
      about: 'Giới thiệu',
      primaryNavLabel: 'Điều hướng chính',
    },
    theme: {
      system: 'Hệ thống',
      light: 'Sáng',
      dark: 'Tối',
      switchToLight: 'Chuyển sang chế độ sáng',
      switchToDark: 'Chuyển sang chế độ tối',
    },
    footer: {
      tagline: 'Trung tâm khám phá, mở và tải về các ứng dụng trong hệ sinh thái Alpha.',
      copyright: '© 2026 Alpha-Bet',
    },
    titles: {
      home: 'Alpha-Bet — Danh mục ứng dụng',
      favorites: 'Yêu thích — Alpha-Bet',
      about: 'Giới thiệu — Alpha-Bet',
      notFound: 'Không tìm thấy trang — Alpha-Bet',
      appNotFound: 'Không tìm thấy ứng dụng — Alpha-Bet',
      appComingSoon: (name) => `${name} — Sắp ra mắt | Alpha-Bet`,
      verify: (name) => `${name} — Thông tin | Alpha-Bet`,
      downloadsUnavailable: 'Chưa có bản tải — Alpha-Bet',
      install: (name) => `Tải ${name} — Alpha-Bet`,
      webUnavailable: 'Chưa có bản Web — Alpha-Bet',
      launching: (name) => `Đang mở ${name} — Alpha-Bet`,
      webStatus: (name) => `Trạng thái Web ${name} — Alpha-Bet`,
    },
    home: {
      eyebrow: 'HỆ SINH THÁI ALPHA',
      headline: 'Khám phá bảng chữ cái Hy Lạp',
      subtitle: 'Khám phá, mở trực tiếp và tải về các ứng dụng trong hệ sinh thái Alpha từ một nơi duy nhất.',
      activeCount: 'đang chạy',
      slotsCount: 'mục chữ cái',
      liveWebCount: 'web trực tuyến',
      searchPlaceholder: 'Tìm ứng dụng, ký tự Hy Lạp hoặc nền tảng...',
      searchLabel: 'Tìm kiếm ứng dụng',
      clearSearch: 'Xóa tìm kiếm',
      filterLabel: 'Lọc ứng dụng',
      filters: {
        all: 'Tất cả',
        available: 'Khả dụng',
        web: 'Web',
        android: 'Android',
        windows: 'Windows',
      },
      spotlightEyebrow: 'SẴN SÀNG TRUY CẬP',
      spotlightHeading: 'Ứng dụng khả dụng',
      activeTag: (count) => `${count} khả dụng`,
      directoryEyebrow: 'KHÁM PHÁ',
      directoryHeading: 'Danh mục ứng dụng',
      emptyQuery: (query) => `Không tìm thấy ứng dụng nào cho “${query}”.`,
      emptyFilter: 'Không có ứng dụng nào khớp bộ lọc đã chọn.',
      resetFilters: 'Đặt lại bộ lọc',
    },
    actions: {
      open: 'Mở',
      download: 'Tải',
      info: 'Thông tin',
      done: 'Xong',
      infoPage: 'Trang thông tin',
      backToDirectory: 'Về danh mục',
      backToApp: (name) => `Quay lại ${name}`,
      returnToDirectory: 'Quay về danh mục',
      exploreDirectory: 'Xem danh mục',
      openAlpha: 'Mở Alpha',
    },
    status: {
      comingSoon: 'Sắp ra mắt',
      webLive: 'Web trực tuyến',
      liveOnWeb: 'Chạy trên Web',
      androidApk: 'Android APK',
      available: 'Khả dụng',
      checking: 'Đang kiểm tra...',
      liveAndReady: 'Sẵn sàng',
      liveAndReadyAt: (id) => `Đang chạy tại /app/${id}/`,
      pendingBuild: 'Chờ phát hành',
      notAvailable: 'Chưa hỗ trợ',
      pendingUpload: 'Chưa có tệp',
      pendingUploadTitle: 'Gói cài đặt chưa được tải lên.',
    },
    platforms: {
      web: 'Web',
      android: 'Android',
      windows: 'Windows',
      webApp: 'Ứng dụng Web',
      androidApk: 'Android APK',
      androidPackageDetail: 'Gói cài đặt Android (.apk)',
      androidVariants: 'Các bản kiến trúc Android APK khác',
      otherVariants: 'Bản APK khác',
      windowsMsiDetail: 'Trình cài đặt Windows x64 (.msi)',
      windowsArchiveDetail: 'Gói cài đặt Windows',
      yourDevice: 'Thiết bị của bạn',
      webBrowser: 'Trình duyệt Web',
      webOrAndroid: 'Web hoặc Android APK',
      webOrWindows: 'Web hoặc Windows',
      androidDeviceRecommended: 'Android APK (thiết bị này)',
      onlyTarget: (targets) => `Chỉ hỗ trợ ${targets}`,
      notYetReleased: 'Chưa phát hành',
    },
    descriptions: {
      androidOnly: 'Ứng dụng Android (.apk) trong hệ sinh thái Alpha.',
      webOnly: 'Ứng dụng Web trong hệ sinh thái Alpha.',
      multiPlatform: 'Ứng dụng đa nền tảng trong hệ sinh thái Alpha.',
      reservedSlot: 'Vị trí này trong danh mục Hy Lạp được dành cho bản phát hành sắp tới.',
      versionInEcosystem: (version) => `Phiên bản ${version} trong hệ sinh thái Alpha.`,
    },
    sheet: {
      appDetailsAria: (name) => `Chi tiết ứng dụng ${name}`,
      closeDetails: 'Đóng chi tiết',
      applicationEyebrow: 'ỨNG DỤNG',
      roadmapEyebrow: 'LỘ TRÌNH',
      comingSoonBody: (name) =>
        `${name} chưa được phát hành. Toàn bộ 24 ký tự Hy Lạp đều được đánh dấu sẵn để các công cụ mới bổ sung vào danh mục khi ra mắt.`,
    },
    labels: {
      version: 'Phiên bản',
      platforms: 'Nền tảng',
      webRuntime: 'Bản Web',
      recommended: 'Đề xuất',
      releases: 'Phát hành',
      githubReleases: 'GitHub Releases',
      supportedPlatformsAria: 'Nền tảng hỗ trợ',
    },
    verify: {
      notFoundEyebrow: 'KHÔNG TÌM THẤY',
      notFoundTitle: 'Không tìm thấy ứng dụng',
      notFoundBody: (id) => `Không có mục nào trong Alpha-Bet khớp với “${id}”.`,
      comingSoonBody:
        'Ứng dụng này chưa được phát hành. Bạn có thể chuyển sang các ứng dụng đang hoạt động bên cạnh hoặc quay lại danh mục.',
      infoEyebrow: 'THÔNG TIN ỨNG DỤNG',
      infoSubtitle: 'Kiểm tra các nền tảng hỗ trợ và mở trực tiếp hoặc tải gói cài đặt.',
      checkingBundle: 'Đang kiểm tra bản Web...',
      finePrint:
        'Chỉ các bản phát hành chính thức mới hiển thị tại đây. Bạn có thể quay lại danh mục bất cứ lúc nào.',
    },
    install: {
      eyebrow: 'TRUNG TÂM TẢI VỀ',
      unavailableTitle: 'Chưa có bản tải',
      unavailableBody: 'Mục này chưa có gói cài đặt nào được phát hành.',
      subtitle: (version) => `Phiên bản v${version} · Bộ cài đặt chính thức`,
      noPackages: (name) => `Chưa cấu hình gói cài đặt riêng cho ${name}.`,
      webBannerTitle: 'Mở ngay trên trình duyệt',
      webBannerCopy: 'Không cần cài đặt — bản Web đã sẵn sàng.',
      finePrintPrefix: 'Các bộ cài đặt chính thức được tải trực tiếp từ ',
      finePrintFallback: 'Liên kết tải về sẽ tự động kích hoạt khi tệp phát hành được gắn lên hệ thống.',
    },
    webApp: {
      eyebrow: 'ỨNG DỤNG WEB',
      unavailableTitle: 'Chưa hỗ trợ bản Web',
      unavailableNativeBody: (name) =>
        `${name} hiện chỉ phát hành gói cài đặt thiết bị và chưa có bản Web.`,
      unavailableGenericBody: 'Ứng dụng này hiện chưa cung cấp bản chạy trên trình duyệt.',
      openingLabel: (name) => `Đang mở ${name} trên trình duyệt...`,
      checkingLabel: (name) => `Đang kiểm tra bản Web ${name}...`,
      pendingSubtitle: (name, id) =>
        `Bản Web cho ${name} chưa được đưa lên đường dẫn /app/${id}/.`,
      pendingNotice: (id) =>
        `Đường dẫn /app/${id}/ đã được giữ chỗ và đang chờ tệp build Web.`,
    },
    about: {
      eyebrow: 'VỀ DỰ ÁN',
      body: 'Trung tâm tập trung để khám phá, mở và tải về các ứng dụng thuộc hệ sinh thái Alpha. Mỗi ứng dụng gắn với một chữ cái Hy Lạp trong bộ 24 ký tự để bản Web và gói đa nền tảng luôn gọn gàng tại một chỗ.',
      registeredApps: 'Ứng dụng đã đăng ký',
      registeredValue: (active, total) => `${active} / ${total} chữ cái hoạt động`,
      supportedTargets: 'Nền tảng hỗ trợ',
      adaptiveDisplay: 'Giao diện thích ứng',
      adaptiveDisplayValue: 'Theo hệ thống, Sáng & Tối',
      repository: 'Mã nguồn',
      license: 'Giấy phép',
      licenseValue: 'MIT License',
      githubButton: 'Repo GitHub',
      docsEyebrow: 'TÀI LIỆU DỰ ÁN',
      docsTitle: 'README & Giấy phép',
      readmeTab: 'README',
      licenseTab: 'LICENSE',
    },
    notFound: {
      eyebrow: '404 · KHÔNG TÌM THẤY',
      title: 'Trang này không tồn tại.',
      body: 'Đường dẫn bạn truy cập không có trong hệ thống Alpha-Bet.',
    },
    sidebar: {
      ariaLabel: 'Thông tin hệ sinh thái',
      installNotesEyebrow: 'HƯỚNG DẪN CÀI ĐẶT',
      platformMatrixEyebrow: 'BẢNG NỀN TẢNG',
      installingTitle: (name) => `Cài đặt ${name}`,
      supportedTargetsTitle: 'Nền tảng hỗ trợ',
      androidTitle: 'Android (.apk)',
      androidGuide: 'Tải tệp APK và cho phép cài đặt ứng dụng trên thiết bị Android của bạn.',
      windowsMsiTitle: 'Windows (.msi)',
      windowsMsiGuide: 'Tải và chạy trình cài đặt Windows x64 (.msi) để cài ứng dụng lên máy.',
      windowsZipTitle: 'Windows (.zip)',
      windowsZipGuide: 'Giải nén tệp vào thư mục bất kỳ và mở ứng dụng.',
      webBrowserTitle: 'Trình duyệt Web',
      webMissingGuide: 'Chưa phát hành trên trình duyệt — hãy dùng gói cài đặt cho thiết bị.',
      liveInBrowser: 'Đang chạy trên Web',
      pendingBuild: 'Chờ bản dựng',
      supported: 'Có hỗ trợ',
      activeEyebrow: 'ĐANG HOẠT ĐỘNG',
      switchTitle: 'Chuyển ứng dụng',
    },
    releases: {
      latestTag: 'Bản mới nhất',
      publishedOn: 'Ngày phát hành',
      downloadsCount: (count) => `${count} lượt tải`,
      showChangelog: 'Xem ghi chú phát hành',
      hideChangelog: 'Ẩn ghi chú phát hành',
      noChangelog: 'Phiên bản này chưa kèm ghi chú thay đổi.',
      viewRelease: 'Xem trên GitHub',
      loadingMeta: 'Đang lấy thông tin phát hành...',
      syncDelayNotice:
        'Phiên bản và gói cài đặt được đồng bộ tự động mỗi ngày lúc 00:00 UTC (07:00 GMT+7), nên có thể chậm tối đa 1 ngày hoặc khác với bản phát hành mới nhất.',
    },
    share: {
      copyLink: 'Sao chép link',
      copyDownloadLink: 'Chép URL',
      copiedLink: 'Đã sao chép đường dẫn trang.',
      copiedDownload: 'Đã sao chép đường dẫn tải xuống.',
      copyFailed: 'Không thể sao chép tự động.',
      qrButton: 'Mã QR',
      qrTitle: (name) => `Quét để tải ${name}`,
      qrSubtitle: 'Mở camera điện thoại Android để quét và tải tệp APK trực tiếp.',
      closeQr: 'Đóng mã QR',
    },
    recent: {
      title: 'Vừa mở gần đây',
      clear: 'Xóa',
    },
    error: {
      eyebrow: 'LỖI HIỂN THỊ',
      title: 'Đã xảy ra sự cố',
      body: 'Một lỗi ngoài ý muốn đã làm gián đoạn màn hình này. Hãy tải lại trang để khôi phục Alpha-Bet.',
      reload: 'Tải lại trang',
    },
    command: {
      trigger: 'Lệnh nhanh',
      placeholder: 'Gõ tên app, giao diện, ngôn ngữ hoặc màu nhấn...',
      dialogLabel: 'Bảng lệnh nhanh',
      empty: 'Không tìm thấy lệnh phù hợp.',
      groups: {
        apps: 'Ứng dụng',
        navigation: 'Điều hướng',
        appearance: 'Giao diện & Phản hồi',
      },
      openWeb: (name) => `Mở ${name} Web`,
      downloadApp: (name) => `Tải ${name}`,
      appInfo: (name) => `Thông tin ${name}`,
      themeSystem: 'Giao diện: Hệ thống',
      themeLight: 'Giao diện: Sáng',
      themeDark: 'Giao diện: Tối',
      langVi: 'Ngôn ngữ: Tiếng Việt (VI)',
      langEn: 'Ngôn ngữ: English (EN)',
      accentPrefix: (name) => `Màu nhấn: ${name}`,
      hapticOn: 'Phản hồi rung: Bật',
      hapticOff: 'Phản hồi rung: Tắt',
      close: 'Đóng bảng lệnh',
      hints: '↑↓ Chọn · Enter Chạy · Esc Đóng',
    },
    accent: {
      label: 'Màu nhấn',
      indigo: 'Chàm Indigo',
      gold: 'Vàng Hoàng hôn',
      cyan: 'Xanh Cyan',
      violet: 'Tím Vũ trụ',
      aurora: 'Cực quang Aurora',
      auroraUnlocked: 'Đã mở khóa chế độ Aurora cầu vồng!',
      auroraDisabled: 'Đã quay về màu Chàm Indigo.',
    },
    pwa: {
      installApp: 'Cài App',
      commandLabel: 'Cài đặt ứng dụng Alpha-Bet (PWA)',
    },
    trivia: {
      eyebrow: 'CHÚ THÍCH CHỮ CÁI HY LẠP',
      pronunciation: 'Cách đọc',
    },
    sha256: {
      copyLabel: 'Chép mã SHA-256',
      copied: 'Đã sao chép mã SHA-256.',
    },
    shareNative: {
      button: 'Chia sẻ',
    },
    directoryView: {
      label: 'Chế độ xem danh mục',
      grid: 'Lưới',
      orbit: 'Quỹ đạo',
      orbitHint: 'Kéo để xoay có quán tính, giữ logo giữa để tăng tốc, nhấn chữ cái để mở trang.',
      orbitCenterLabel: 'Trung tâm Alpha-Bet',
      switchedGrid: 'Đã chuyển sang chế độ Lưới.',
      switchedOrbit: 'Đã chuyển sang chế độ Quỹ đạo.',
    },
    favorites: {
      eyebrow: 'BỘ SƯU TẬP ĐÃ LƯU',
      title: 'Yêu thích',
      subtitle: (shortcut) =>
        `Lưu các ứng dụng bạn thường dùng ở mục riêng. Nhấn ${shortcut} bất kỳ lúc nào để chuyển nhanh.`,
      savedCount: 'đã lưu',
      quickSwitchHint: 'chuyển nhanh',
      clearAll: 'Xóa tất cả',
      clearedToast: 'Đã xóa toàn bộ mục yêu thích.',
      emptyTitle: 'Chưa có mục yêu thích nào',
      emptyBody: 'Nhấn dấu sao trên ứng dụng hoặc chữ cái bất kỳ để ghim vào đây.',
      activeEyebrow: 'SẴN SÀNG MỞ',
      activeHeading: 'Ứng dụng đã lưu',
      upcomingEyebrow: 'KÝ TỰ ĐÃ ĐÁNH DẤU',
      upcomingHeading: 'Mục sắp ra mắt',
      save: 'Lưu',
      saved: 'Đã lưu',
      addAria: (name) => `Thêm ${name} vào yêu thích`,
      removeAria: (name) => `Bỏ ${name} khỏi yêu thích`,
      addedToast: (name) => `Đã thêm ${name} vào Yêu thích.`,
      removedToast: (name) => `Đã bỏ ${name} khỏi Yêu thích.`,
      switchedFavorites: 'Đã mở mục Yêu thích.',
      switchedDirectory: 'Đã quay về Danh mục.',
    },
    shortcuts: {
      dialogLabel: 'Bảng phím tắt',
      eyebrow: 'PHÍM TẮT',
      title: 'Bảng phím tắt',
      close: 'Đóng bảng phím tắt',
      groups: {
        navigation: 'Điều hướng & Thao tác',
        view: 'Danh mục & Bố cục',
      },
      items: {
        favoritesToggle: 'Chuyển Danh mục ↔ Yêu thích',
        commandPalette: 'Bảng lệnh nhanh',
        keymap: 'Mở bảng phím tắt',
        settings: 'Mở cài đặt',
        search: 'Tìm kiếm nhanh',
        gridView: 'Đổi sang chế độ Lưới',
        orbitView: 'Đổi sang chế độ Quỹ đạo',
        gridArrows: 'Di chuyển giữa các chữ cái',
        closeModal: 'Đóng hộp thoại / xóa tìm kiếm',
      },
    },
    settings: {
      button: 'Cài đặt',
      dialogLabel: 'Cài đặt ứng dụng',
      eyebrow: 'TÙY CHỈNH',
      title: 'Cài đặt',
      close: 'Đóng cài đặt',
      sections: {
        general: 'Ngôn ngữ & Giao diện',
        appearance: 'Màu sắc & Bố cục',
        effects: 'Hiệu ứng & Chuyển động',
        shortcuts: 'Phím tắt',
        updates: 'Dữ liệu & Đồng bộ',
      },
      languageLabel: 'Ngôn ngữ',
      themeLabel: 'Giao diện',
      accentLabel: 'Màu nhấn',
      defaultViewLabel: 'Kiểu danh mục',
      starfieldLabel: 'Nền sao vũ trụ',
      starfieldDesc: 'Lớp sao mờ trôi parallax phía sau giao diện.',
      tiltLabel: 'Nghiêng thẻ 3D',
      tiltDesc: 'Hiệu ứng nghiêng nhẹ & ánh sáng lướt theo chuột trên PC.',
      reducedMotionLabel: 'Giảm chuyển động',
      reducedMotionDesc: 'Hạn chế hiệu ứng động và dừng tự xoay Orbit.',
      hapticLabel: 'Phản hồi rung',
      hapticDesc: 'Rung nhẹ khi chạm các nút trên điện thoại Android.',
      clearCache: 'Xóa cache & lịch sử',
      cacheCleared: 'Đã xóa bộ nhớ đệm release và lịch sử mở gần đây.',
      resetDefaults: 'Đặt lại mặc định',
      defaultsRestored: 'Đã khôi phục cài đặt mặc định.',
      recordingShortcut: 'Nhấn tổ hợp phím mới...',
      shortcutInvalid: 'Hãy dùng Ctrl hoặc Alt kèm 1 phím (vd: Ctrl+B hoặc Alt+F).',
      shortcutReserved: (combo) => `${combo} đã được dùng cho phím tắt khác.`,
      shortcutSaved: (combo) => `Đã lưu phím tắt: ${combo}`,
      shortcutReset: 'Đã đặt lại phím tắt về Ctrl+B.',
      resetShortcutTitle: 'Đặt lại phím tắt mặc định (Ctrl+B)',
    },
  },
}
