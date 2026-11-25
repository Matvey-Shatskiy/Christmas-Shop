import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('cart_items')
@Unique('uq_cart_items_user_product', ['user_id', 'product_id'])
export class CartItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'uuid' })
  product_id: string;

  @Column({ type: 'int' })
  quantity: number;
}
