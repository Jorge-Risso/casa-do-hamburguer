import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import {
  removeProductImage,
  uploadProductImage,
} from "../services/productImageStorage.js";

const deleteProductParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const productImageParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createProductSchema = z.object({
  name: z.string().trim().min(2, "Nome do produto é obrigatório."),

  description: z
    .string()
    .trim()
    .min(5, "Descrição deve ter pelo menos 5 caracteres."),

  price: z.coerce.number().positive("Preço deve ser maior que zero."),

  category: z.string().trim().min(2, "Categoria é obrigatória."),
});

export const createProduct = async (req: Request, res: Response) => {
  let uploadedImage: Awaited<ReturnType<typeof uploadProductImage>> | undefined;

  try {
    const parsedBody = createProductSchema.safeParse(req.body);

    if (!parsedBody.success) {
      return res.status(400).json({
        message: "Dados do produto inválidos.",
        errors: parsedBody.error.flatten().fieldErrors,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "A imagem do produto é obrigatória.",
      });
    }

    const { name, description, price, category } = parsedBody.data;

    uploadedImage = await uploadProductImage(req.file);

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        category,
        img: uploadedImage.url,
      },
    });

    return res.status(201).json({
      message: "Produto criado com sucesso.",
      product,
    });
  } catch (error) {
    if (uploadedImage) {
      try {
        await removeProductImage(uploadedImage.path);
      } catch (cleanupError) {
        console.error("Erro ao remover imagem após falha no cadastro:", cleanupError);
      }
    }

    console.error("Erro ao criar produto:", error);

    return res.status(500).json({
      message: "Erro ao criar produto.",
    });
  }
};

export const updateProductImage = async (req: Request, res: Response) => {
  let uploadedImage: Awaited<ReturnType<typeof uploadProductImage>> | undefined;

  try {
    const parsedParams = productImageParamsSchema.safeParse(req.params);

    if (!parsedParams.success) {
      return res.status(400).json({
        message: "ID do produto inválido.",
        errors: parsedParams.error.flatten().fieldErrors,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "A imagem do produto é obrigatória.",
      });
    }

    const { id } = parsedParams.data;
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Produto não encontrado.",
      });
    }

    uploadedImage = await uploadProductImage(req.file);

    const product = await prisma.product.update({
      where: { id },
      data: { img: uploadedImage.url },
    });

    return res.status(200).json({
      message: "Imagem do produto atualizada com sucesso.",
      product,
    });
  } catch (error) {
    if (uploadedImage) {
      try {
        await removeProductImage(uploadedImage.path);
      } catch (cleanupError) {
        console.error("Erro ao remover imagem após falha na atualização:", cleanupError);
      }
    }

    console.error("Erro ao atualizar imagem do produto:", error);

    return res.status(500).json({
      message: "Erro ao atualizar imagem do produto.",
    });
  }
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
    });

    return res.status(200).json({
      products,
    });
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);

    return res.status(500).json({
      message: "Erro no servidor!",
    });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const parsedParams = deleteProductParamsSchema.safeParse(req.params);

    if (!parsedParams.success) {
      return res.status(400).json({
        message: "ID do produto inválido.",
        errors: parsedParams.error.flatten().fieldErrors,
      });
    }

    const { id } = parsedParams.data;

    const findProduct = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!findProduct || !findProduct.isActive) {
      return res.status(404).json({
        message: "Produto não encontrado.",
      });
    }

    await prisma.$transaction(async (transaction) => {
      await transaction.product.update({
        where: { id },
        data: { isActive: false },
      });

      await transaction.cartItem.deleteMany({
        where: { productId: id },
      });
    });

    return res.json({
      message: "Produto arquivado com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao deletar produto:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(409).json({
        message:
          "Não foi possível arquivar este produto devido a um vínculo no banco de dados.",
      });
    }

    return res.status(500).json({
      message: "Erro no servidor!",
    });
  }
};
