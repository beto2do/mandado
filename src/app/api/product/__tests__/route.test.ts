/**
 * @jest-environment node
 */
import { POST, PUT } from "../route";
import { createProduct, updateProduct } from "../../../../data/product.data";

jest.mock("../../../../data/product.data", () => ({
  findProducts: jest.fn(),
  createProduct: jest.fn(),
  updateProduct: jest.fn(),
}));

const product = {
  name: "Eggs",
  status: "VIEW",
  isGrabbed: false,
  category: "Dairy",
  calories: 1,
  fat: 2,
  carbs: 3,
  protein: 4,
  isOutOfStock: true,
};

function jsonRequest(method: string, body: unknown) {
  return new Request("http://localhost/api/product", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("POST responds with the created product, including its _id", async () => {
  (createProduct as jest.Mock).mockResolvedValue({
    ...product,
    _id: "65d0f0f0f0f0f0f0f0f0f0f0",
  });

  const response = await POST(jsonRequest("POST", product));

  expect(createProduct).toHaveBeenCalledWith(product);
  expect(await response.json()).toEqual({
    ...product,
    _id: "65d0f0f0f0f0f0f0f0f0f0f0",
  });
});

test("PUT waits for the update before responding", async () => {
  (updateProduct as jest.Mock).mockRejectedValue(new Error("db down"));
  const update = { ...product, _id: "65d0f0f0f0f0f0f0f0f0f0f0" };

  await expect(PUT(jsonRequest("PUT", update))).rejects.toThrow("db down");
  expect(updateProduct).toHaveBeenCalledWith(update);
});
