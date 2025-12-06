export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        frosty: {
          pink: "#FF8BA7",
          cream: "#FFF4E6",
          blue: "#DCEBFF",
          mint: "#C6F5E9",
          chocolate: "#6B4F4F",
        },
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15,23,42,0.06)",
      },
      borderRadius: {
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
