import React from 'react';
import {
    Box,
    Divider,
    Paper,
    Typography,
} from '@mui/material';
import '../../index.css';
import {
    IOrder,
    OrderItemDto
} from '@/api/dtos';

interface OrderHistoryCardProps {
    orders: IOrder[];
    item: OrderItemDto;
    getOrderTotal: (order: IOrder) => number;
}

export default function OrderHistoryCard({ orders, getOrderTotal }: OrderHistoryCardProps) {
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2
            }}>
            {orders.map((order) => (
                <Paper
                    key={order.id}
                    variant="outlined"
                    sx={{
                        p: 2.25,
                        borderRadius: '16px',
                        bgcolor: 'white'
                    }}>
                    <Box
                        sx={{
                            direction: "row",
                            justifyContent: "space-between",
                            gap: 1.5,
                            fontWeight: 600
                        }}>
                        <Typography
                            sx={{
                                fontWeight: 600
                            }}>
                            Order #{order.orderIndex}
                        </Typography>
                        <Typography
                            color="text.secondary">
                            {new Date(order.created_at).toLocaleDateString()}
                        </Typography>
                    </Box>

                    <Divider
                        sx={{ my: 1.25 }} />
                    <Box
                        component="ul"
                        sx={{
                            listStyle: 'none',
                            m: 0,
                            p: 0,
                            gap: 0.75
                        }}>
                        {order.items.map((item) => (
                            <Box
                                component="li"
                                key={item.item_id}
                                sx={{
                                    direction: "row",
                                    justifyContent: "space-between",
                                    gap: 1.5
                                }}>
                                <Typography>
                                    {item.title}
                                </Typography>
                                <Typography>
                                    {item.quantity} × {item.price} $
                                </Typography>
                            </Box>
                        ))}
                    </Box>

                    <Divider sx={{ my: 1.25 }} />
                    <Box
                        sx={{
                            direction: "row",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}>
                        <Typography
                            sx={{
                                fontWeight: 700
                            }}>
                            Total:
                        </Typography>
                        <Typography
                            variant="h6"
                            color="primary"
                            sx={{
                                fontWeight: 700
                            }}>
                            {getOrderTotal(order)} $
                        </Typography>
                    </Box>
                </Paper>
            ))}
        </Box>
    )
}