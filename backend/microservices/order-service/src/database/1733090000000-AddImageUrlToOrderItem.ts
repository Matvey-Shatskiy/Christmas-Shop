import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddImageUrlToOrderItem1733090000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'order_item',
      new TableColumn({
        name: 'image_url',
        type: 'varchar',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('order_item', 'image_url');
  }
}
