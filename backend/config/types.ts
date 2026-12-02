import { password } from "bun";
import z from "zod";

export const signupInput = z.object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.email(),
    password: z.string().min(6)
});

export const signinInput = z.object({
    email: z.email(),
    password: z.string().min(6)
})

export const updateInput = z.object({
    password: z.string().min(6),
    firstName: z.string(),
    lastName: z.string()
})

export const transactionInput = z.object({
    to: z.string(),
    amount: z.int()
})
