const express = require("express");
const router = express.Router();

const {
	findUser,
	editName,
	editDisplayPicture,
	deleteAccountRequest,
	deleteAccount,

	getMyActivities,
} = require("../controllers/User");
const auth = require("../middlewares/auth");

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/findUser", findUser);
router.post("/editName", auth, editName);
router.post("/editDisplayPicture", auth, editDisplayPicture);
router.get("/getMyActivities", auth, getMyActivities);

router.post("/delete-account-request", deleteAccountRequest);
router.post("/delete-account", auth, deleteAccount);

module.exports = router;
