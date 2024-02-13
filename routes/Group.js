const express = require("express");
const router = express.Router();

const controller = require("../controllers/Group");
const auth = require("../middlewares/auth");

const {
	createGroup,
	getGroup,
	leaveGroup,
	getGroupDetails,
	addMember,
	editName,
	deleteGroup,
	addContacts,
} = controller;
router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/edit-name", auth, editName);
router.post("/create-group", auth, createGroup);
router.post("/delete-group", auth, deleteGroup);

router.post("/add-member", addMember);
router.post("/add-contacts", auth, addContacts);

router.post("/leave-group", auth, leaveGroup);
router.get("/get-group/:groupId", auth, getGroup);
router.get("/get-group-details/:groupId", getGroupDetails);

module.exports = router;
