const express = require("express");

const app = express();

app.get("/ping", (req, res) => {
  res.json({
    message: "SafeHood API running",
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
