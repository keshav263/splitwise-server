const express = require("express");
const router = express.Router();

const {
	findUser,
	editName,
	editDisplayPicture,
} = require("../controllers/User");
const auth = require("../middlewares/auth");

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/findUser", findUser);
router.post("/editName", auth, editName);
router.post("/editDisplayPicture", auth, editDisplayPicture);

module.exports = router;
