import {
  getUsersService,
  createUserService,
  updateUserService,
} from "../services/user.service.js";

export const getUsers = async (req, res) => {
  try {
    const users = await getUsersService();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Error obteniendo usuarios" });
  }
};

export const createUser = async (req, res) => {
  try {
    const user = await createUserService(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updated = await updateUserService(
      req.params.id,
      req.body
    );
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
