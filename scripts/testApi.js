import axios from "axios";

async function run() {
  try {
    const res = await axios.get("http://localhost:3001/api/testimonials");
    console.log("Status Code:", res.status);
    console.log("Testimonials count:", res.data?.length);
    console.log("Response data:", JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error("API error:", err.message);
    if (err.response) {
      console.error("Response data:", err.response.data);
      console.error("Response status:", err.response.status);
    }
  }
}

run();
