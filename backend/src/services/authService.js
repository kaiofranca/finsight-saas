import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository.js';

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10');

export const authService = {
  async register(name, email, password) {
    if (!name || !email || !password) {
      throw new Error('Todos os campos são obrigatórios.');
    }
    
    if (password.length < 6) {
      throw new Error('A senha deve ter no mínimo 6 caracteres.');
    }

    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('E-mail já está em uso.');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = await userRepository.createUser(name, email, passwordHash);

    const token = this.generateToken(newUser);
    return { user: newUser, token };
  },

  async login(email, password) {
    if (!email || !password) {
      throw new Error('E-mail e senha são obrigatórios.');
    }

    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Credenciais inválidas.');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new Error('Credenciais inválidas.');
    }

    const token = this.generateToken(user);
    
    // Removendo o hash da senha antes de retornar
    const { password_hash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  },

  generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
  }
};
