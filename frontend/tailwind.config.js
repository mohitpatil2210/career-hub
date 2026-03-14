module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Jobseeker theme — teal
        brand: "#14b8a6",
        "brand-dark": "#0f766e",
        // Employer theme — violet
        employer: "#7c3aed",
        "employer-dark": "#5b21b6",
        "employer-light": "#ede9fe",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        pulseFast: "pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
