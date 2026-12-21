export interface GreekTriviaEntry {
  greekName: string
  transliteration: string
  enNote: string
  viNote: string
}

export const GREEK_TRIVIA: Record<string, GreekTriviaEntry> = {
  alpha: {
    greekName: 'Άλφα',
    transliteration: 'álpha',
    enNote: 'The beginning — first letter, fine-structure constant, and angles.',
    viNote: 'Khởi đầu — chữ cái đầu tiên, hằng số cấu trúc tinh tế và góc.',
  },
  beta: {
    greekName: 'Βήτα',
    transliteration: 'bēta',
    enNote: 'Second letter — used for beta testing, beta radiation, and finance risk.',
    viNote: 'Chữ thứ 2 — dùng trong bản thử nghiệm beta, bức xạ beta và tài chính.',
  },
  gamma: {
    greekName: 'Γάμμα',
    transliteration: 'gámma',
    enNote: 'Photon energy, gamma rays, Lorentz factor, and color brightness curves.',
    viNote: 'Tia gamma, năng lượng photon, hệ số Lorentz và đường cong sáng tối.',
  },
  delta: {
    greekName: 'Δέλτα',
    transliteration: 'délta',
    enNote: 'Represents change or difference (Δx), river deltas, and aircraft wings.',
    viNote: 'Biểu thị sự thay đổi hay độ chênh lệch (Δx) và đồng bằng châu thổ.',
  },
  epsilon: {
    greekName: 'Έψιλον',
    transliteration: 'épsilon',
    enNote: 'Infinitesimally small quantities in calculus and permittivity in physics.',
    viNote: 'Đại lượng vô cùng nhỏ trong giải tích và hằng số điện môi.',
  },
  zeta: {
    greekName: 'Ζήτα',
    transliteration: 'zēta',
    enNote: 'Famous for the Riemann zeta function and damping ratios in control systems.',
    viNote: 'Nổi tiếng với hàm zeta Riemann và hệ số tắt dần trong điều khiển.',
  },
  eta: {
    greekName: 'Ήτα',
    transliteration: 'ēta',
    enNote: 'Denotes efficiency (η) in thermodynamics and viscosity in fluid dynamics.',
    viNote: 'Ký hiệu hiệu suất (η) trong nhiệt động lực học và độ nhớt chất lỏng.',
  },
  theta: {
    greekName: 'Θήτα',
    transliteration: 'thēta',
    enNote: 'Common symbol for angles (θ), brain waves, and asymptotic bounds Θ(n).',
    viNote: 'Ký hiệu phổ biến cho góc (θ), sóng não và độ phức tạp Θ(n).',
  },
  iota: {
    greekName: 'Ιώτα',
    transliteration: 'iōta',
    enNote: 'Smallest Greek letter — idiomatically means the tiniest amount.',
    viNote: 'Chữ cái nhỏ nhất trong bảng Hy Lạp — mang nghĩa lượng cực nhỏ.',
  },
  kappa: {
    greekName: 'Κάππα',
    transliteration: 'káppa',
    enNote: 'Used for curvature of curves (κ), thermal conductivity, and agreement scores.',
    viNote: 'Biểu thị độ cong (κ), độ dẫn nhiệt và hệ số đồng thuận thống kê.',
  },
  lambda: {
    greekName: 'Λάμδα',
    transliteration: 'lámda',
    enNote: 'Wavelength (λ), eigenvalues in linear algebra, and anonymous lambda functions.',
    viNote: 'Bước sóng (λ), trị riêng trong đại số và hàm ẩn danh (lambda).',
  },
  mu: {
    greekName: 'Μυ',
    transliteration: 'mu',
    enNote: 'Micro- prefix (μm), statistical mean, and friction coefficients.',
    viNote: 'Tiền tố micro (μm), giá trị trung bình thống kê và hệ số ma sát.',
  },
  nu: {
    greekName: 'Νυ',
    transliteration: 'nu',
    enNote: 'Wave frequency (ν), neutrinos in particle physics, and kinematic viscosity.',
    viNote: 'Tần số sóng (ν), hạt neutrino trong vật lý và độ nhớt động học.',
  },
  xi: {
    greekName: 'Ξι',
    transliteration: 'xi',
    enNote: 'Random variables in probability, Xi baryons, and dimensionless parameters.',
    viNote: 'Biến ngẫu nhiên trong xác suất và hạt baryon Xi trong vật lý.',
  },
  omicron: {
    greekName: 'Όμικρον',
    transliteration: 'ómikron',
    enNote: 'Literally “small O” — ancestor of Latin O and Big-O notation O(n).',
    viNote: 'Nghĩa là “chữ O nhỏ” — nguồn gốc ký hiệu O lớn trong thuật toán.',
  },
  pi: {
    greekName: 'Πι',
    transliteration: 'pi',
    enNote: 'Ratio of a circle’s circumference to diameter (π ≈ 3.14159) and product Π.',
    viNote: 'Tỉ số chu vi trên đường kính hình tròn (π ≈ 3.14159) và ký hiệu tích Π.',
  },
  rho: {
    greekName: 'Ρω',
    transliteration: 'rho',
    enNote: 'Density (ρ), electrical resistivity, and correlation coefficients.',
    viNote: 'Khối lượng riêng (ρ), điện trở suất và hệ số tương quan.',
  },
  sigma: {
    greekName: 'Σίγμα',
    transliteration: 'sígma',
    enNote: 'Summation (Σ), standard deviation (σ), and stress in mechanics.',
    viNote: 'Ký hiệu tổng (Σ), độ lệch chuẩn (σ) và ứng suất cơ học.',
  },
  tau: {
    greekName: 'Ταυ',
    transliteration: 'tau',
    enNote: 'Torque (τ), time constants in circuits, and the full-turn constant τ = 2π.',
    viNote: 'Mô-men xoắn (τ), hằng số thời gian mạch điện và hằng số τ = 2π.',
  },
  upsilon: {
    greekName: 'Ύψιλον',
    transliteration: 'ýpsilon',
    enNote: 'Origin of the Latin letters U, V, W, and Y; also names the Upsilon meson.',
    viNote: 'Nguồn gốc của các chữ U, V, W, Y; cũng là tên hạt meson Upsilon.',
  },
  phi: {
    greekName: 'Φι',
    transliteration: 'phi',
    enNote: 'Golden ratio (φ ≈ 1.618), magnetic flux (Φ), and phase angles.',
    viNote: 'Tỉ lệ vàng (φ ≈ 1.618), từ thông (Φ) và góc pha sóng.',
  },
  chi: {
    greekName: 'Χι',
    transliteration: 'chi',
    enNote: 'Chi-squared test (χ²) in statistics and electric susceptibility.',
    viNote: 'Kiểm định chi bình phương (χ²) và độ cảm điện từ.',
  },
  psi: {
    greekName: 'Ψι',
    transliteration: 'psi',
    enNote: 'Quantum wave function (ψ) and the universal symbol of psychology.',
    viNote: 'Hàm sóng lượng tử (ψ) và biểu tượng của ngành tâm lý học.',
  },
  omega: {
    greekName: 'Ωμέγα',
    transliteration: 'ōméga',
    enNote: '“Great O” — final letter, electrical resistance (Ω), and angular velocity (ω).',
    viNote: '“Chữ O lớn” — chữ cuối cùng, đơn vị điện trở Ohm (Ω) và tốc độ góc (ω).',
  },
}
