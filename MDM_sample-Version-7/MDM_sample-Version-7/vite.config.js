import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
})

 
// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// export default defineConfig({
//   plugins: [react()],
//   test: {
//     globals: true,     // allows using describe/it/expect without import
//     environment: "jsdom", // needed for DOM APIs
//     // we'll create this
//   },
// });
