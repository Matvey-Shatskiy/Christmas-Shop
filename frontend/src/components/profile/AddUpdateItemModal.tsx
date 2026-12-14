import { useEffect, useState } from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    Divider,
    IconButton,
    MenuItem,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { useCreateItemMutation, useUpdateItemByIdMutation } from '../../api/catalog.api';
import { useUploadCatalogImageMutation } from '../../api/catalog.api';
import ErrorState from '../ui/ErrorState';
import SuccessModal from './SuccessModal';
import './FileLoader.css';
import { UpdateCatalogItemDto } from '../../api/dtos';

type AddUpdateItemsModalProps = {
    isOpen: boolean;
    currentItem: UpdateCatalogItemDto;
    onClose: () => void;
};

function isLoadableImage(url: string): Promise<boolean> {
    try {
        const parsedUrl = new URL(url);

        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            return Promise.resolve(false);
        }
    } catch {
        return Promise.resolve(false);
    }

    return new Promise((resolve) => {
        const image = new Image();
        const timeout = window.setTimeout(() => resolve(false), 8000);

        image.onload = () => {
            window.clearTimeout(timeout);
            resolve(true);
        };

        image.onerror = () => {
            window.clearTimeout(timeout);
            resolve(false);
        };

        image.src = url;
    });
}

export default function AddUpdateItemsModal({ isOpen, currentItem, onClose }: AddUpdateItemsModalProps) {
    const [value, setValue] = useState(currentItem);
    const [createItem] = useCreateItemMutation();
    const [updateItem] = useUpdateItemByIdMutation();
    const [errorMessage, setErrorMessage] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState('');
    const [uploadCatalogImage] = useUploadCatalogImageMutation();
    const [successMessage, setSuccessMessage] = useState('');
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);

    const handleInputChange = (field: string, newValue: string | number) => {
        setValue((prev) => ({ ...prev, [field]: newValue }));
    };
    useEffect(() => {
        setValue(currentItem);
        setImageUrl(currentItem.imageUrl ?? '');
        setImageFile(null);
    }, [currentItem, isOpen]);

    const handleSaveItem = async () => {
        const url = imageUrl.trim();

        setErrorMessage('');

        if (value.title.trim() === ''
            || value.description.trim() === ''
            || value.cost <= 0
            || value.quantity <= 0
            || (!imageFile && url === '')
            || value.category.trim() === '') {
            setErrorMessage('Please fill in all fields with valid values');
            return;
        }

        if (!imageFile && url) {
            const valid = await isLoadableImage(url);

            if (!valid) {
                setErrorMessage('Please enter a valid image URL');
                return;
            }
        }

        try {
            let finalImageUrl = imageUrl.trim();

            if (imageFile) {
                const uploaded = await uploadCatalogImage(imageFile).unwrap();
                finalImageUrl = uploaded.imageUrl;
            }

            if (currentItem.id) {
                await updateItem({
                    id: currentItem.id,
                    title: value.title.trim(),
                    description: value.description.trim(),
                    cost: Number(value.cost),
                    quantity: Number(value.quantity),
                    imageUrl: finalImageUrl || undefined,
                    category: value.category,
                }).unwrap();
                setSuccessMessage('Item updated successfully!');
            } else {
                await createItem({
                    title: value.title.trim(),
                    description: value.description.trim(),
                    cost: Number(value.cost),
                    quantity: Number(value.quantity),
                    imageUrl: finalImageUrl || undefined,
                    category: value.category,
                    createdBy: localStorage.getItem('userId'),
                }).unwrap();
                setSuccessMessage('Item created successfully!');
            }
            setIsSuccessOpen(true);
            onClose();
        } catch {
            setErrorMessage('Could not upload the image or create the product');
        }
        setErrorMessage('');
    }

    return (<>
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogContent sx={{ position: 'relative', p: 3 }}>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            top: 8,
                            right: 8,
                            mb: 2
                        }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Enter properties for {currentItem.id ? 'update item' : ' the new item'}
                        </Typography>
                        <IconButton
                            aria-label="close"
                            onClick={onClose}
                            sx={{
                                alignSelf: 'flex-end',
                                width: 'fit-content',
                                height: 'fit-content',
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Divider sx={{ width: '100%', mb: 2 }} />
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                            width: '100%',
                        }}
                    >

                        <Input
                            label="Title"
                            onChange={(event) => handleInputChange('title', event.target.value)}
                            value={value.title}
                        />

                        <Input
                            multiline
                            label="Description"
                            onChange={(event) => handleInputChange('description', event.target.value)}
                            value={value.description}
                        />

                        <Input
                            label="Cost"
                            type="number"
                            onChange={(event) => handleInputChange('cost', event.target.value)}
                            value={value.cost}
                            slotProps={{
                                htmlInput: {
                                    min: 0,
                                    step: 1
                                }
                            }}>
                        </Input>

                        <Input
                            label="Quantity"
                            type="number"
                            onChange={(event) => handleInputChange('quantity', event.target.value)}
                            value={value.quantity}
                            slotProps={{
                                htmlInput: {
                                    min: 0,
                                    step: 1
                                }
                            }}>
                        </Input>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Input
                                label="Image URL"
                                type="url"
                                value={imageUrl}
                                onChange={(event) => setImageUrl(event.target.value)}
                            />

                            <label
                                htmlFor="image-upload"
                                className="upload-link"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    color: '#1976d2',
                                    textDecoration: 'underline',
                                    whiteSpace: 'nowrap',
                                }}>
                                Or choose an image file
                                <input
                                    id="image-upload"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(event) =>
                                        setImageFile(event.target.files?.[0] ?? null)
                                    }
                                    style={{ display: 'none' }}
                                />
                            </label>
                        </Box>
                        <Input
                            select
                            label="Category"
                            value={value.category}
                            onChange={(event) => handleInputChange('category', event.target.value)}
                        >
                            <MenuItem value="Electronics">Electronics</MenuItem>
                            <MenuItem value="Office Supplies">Office Supplies</MenuItem>
                            <MenuItem value="Home & Kitchen">Home & Kitchen</MenuItem>
                            <MenuItem value="Sports & Outdoors">Sports & Outdoors</MenuItem>
                            <MenuItem value="Books & Study Materials">Books & Study Materials</MenuItem>
                        </Input>
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                            {errorMessage && <ErrorState text={errorMessage} />}
                            {successMessage && <Typography color="success.main">{successMessage}</Typography>}
                        </Box>
                        <Button
                            onClick={handleSaveItem}
                        >
                            {currentItem.id ? 'Update Item' : 'Add Item'}
                        </Button>
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
        <SuccessModal
            isOpen={isSuccessOpen}
            onClose={() => setIsSuccessOpen(false)}
        />
    </>
    )
}