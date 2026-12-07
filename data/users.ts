// Credentials for the public Toolshop demo. Real environments must provide
// them through environment variables instead of falling back to these values.
export const customer = {
  email:
    process.env.TOOLSHOP_CUSTOMER_EMAIL ?? 'customer@practicesoftwaretesting.com',
  password: process.env.TOOLSHOP_CUSTOMER_PASSWORD ?? 'welcome01',
};
