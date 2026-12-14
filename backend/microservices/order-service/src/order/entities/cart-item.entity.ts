import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('cart_items')
@Unique('uq_cart_items_user_product', ['userId', 'productId'])
export class CartItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ type: 'int' })
  quantity: number;
}
