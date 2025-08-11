import React, { useContext, useEffect, useState } from 'react';
import { MyContext } from '../App';
import { Button, Card, Icon, Image, Modal, Form, Input, Grid } from 'semantic-ui-react';
import { onValue, ref, set } from 'firebase/database';
import { db, initializeAdmin } from './firebase';

// Import images from assets
import pipe from '../assets/2inchpipe.jpg';
import books from '../assets/books.jpg';
import cardboard from '../assets/cardboard.jpg';
import iron from '../assets/iron.jpg';
import newspaper from '../assets/newspaper.jpg';
import plastic from '../assets/plastic.jpg';
import steel from '../assets/steel.jpg';
import stock2025june from '../assets/stock2025june.jpg';

// Image mapping object
const imageMap = {
  '2inchpipe.jpg': pipe,
  'books.jpg': books,
  'cardboard.jpg': cardboard,
  'iron.jpg': iron,
  'newspaper.jpg': newspaper,
  'plastic.jpg': plastic,
  'steel.jpg': steel,
  'stock2025june.jpg': stock2025june
};

export default function Products() {
  const { user, admins } = useContext(MyContext);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newPrice, setNewPrice] = useState('');

  const isAdmin = user && (admins.includes(user.email) || window.sessionStorage.getItem('isAdmin'));

  const [products, setProducts] = useState({});

  useEffect(() => {
    // First, set up products listener
    console.log('Initializing products fetch...');
    const productsRef = ref(db, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      console.log('Got snapshot:', snapshot.val());
      if (!snapshot.exists()) {
        console.log('No data exists');
        return setProducts({});
      }
      const data = snapshot.val();
      console.log('Setting products with data:', data);
      setProducts(data);
    }, (error) => {
      console.error('Error fetching products:', error);
    });

    // Then, initialize admin if needed
    const initAdmin = async () => {
      if (user && user.email === 'smdabdulla510@gmail.com') {
        try {
          await initializeAdmin('smdabdulla510@gmail.com');
          console.log('Admin access initialized successfully');
          // Instead of reloading the page, just update the admin status
          window.sessionStorage.setItem('isAdmin', 'true');
        } catch (error) {
          console.error('Error initializing admin:', error);
        }
      }
    };

    // Check if we need to initialize admin
    if (user && !window.sessionStorage.getItem('isAdmin')) {
      initAdmin();
    }

    return () => unsubscribe();
  }, [user]);

  const openEditModal = (product, id) => {
    setSelectedProduct({ ...product, id });
    setNewPrice(product.price.replace('₹', ''));
    setEditModalOpen(true);
  };

  const handleSavePrice = async () => {
    try {
      if (!user) {
        alert('Please log in first');
        return;
      }

      if (!isAdmin && user.email !== 'smdabdulla510@gmail.com') {
        alert('You must be an admin to edit prices');
        return;
      }

      if (!selectedProduct || !selectedProduct.id) {
        console.error('No product selected');
        return;
      }

      if (!newPrice || isNaN(newPrice)) {
        alert('Please enter a valid price');
        return;
      }

      // Ensure we're keeping the existing product data
      const cleanPrice = newPrice.toString().replace('₹', '');
      const updatedProduct = {
        ...selectedProduct,  // Keep all existing product data
        price: `₹${cleanPrice}`  // Update only the price
      };
      delete updatedProduct.id;  // Remove the id before saving

      console.log('Updating product:', selectedProduct.id, 'with:', updatedProduct);

      await set(ref(db, `products/${selectedProduct.id}`), updatedProduct);
      console.log('Price updated successfully');
      setEditModalOpen(false);
    } catch (error) {
      console.error('Error updating price:', error);
      if (error.message.includes('PERMISSION_DENIED')) {
        console.error('Current user:', user?.email);
        alert('Permission denied. Please ensure you are logged in as smdabdulla510@gmail.com');
      } else {
        alert('Failed to update price: ' + error.message);
      }
    }
  };

  return (
    <>
      <Grid columns={3} centered stackable>
        {Object.entries(products).map(([id, p]) => (
          <Grid.Column key={id} style={{ marginBottom: '2rem' }}>
            <Card>
              <div style={{ height: '200px', overflow: 'hidden' }}>
                <Image
                  src={imageMap[p.image] || p.image}
                  wrapped={true}
                  ui={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              </div>
              <Card.Content>
                <Card.Header>{p.name}</Card.Header>
                <Card.Meta>₹{p.price.replace('₹', '')}</Card.Meta>
                {isAdmin && (
                  <Button
                    icon
                    color="blue"
                    onClick={() => openEditModal(p, id)}
                    style={{ marginTop: '10px' }}
                  >
                    <Icon name='edit' /> Edit Price
                  </Button>
                )}
              </Card.Content>
            </Card>
          </Grid.Column>
        ))}
      </Grid>

      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)} size='tiny'>
        <Modal.Header>Edit Price</Modal.Header>
        <Modal.Content>
          <Form>
            <Form.Field>
              <label>New Price (₹)</label>
              <Input type='number' value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
            </Form.Field>
          </Form>
        </Modal.Content>
        <Modal.Actions>
          <Button onClick={() => setEditModalOpen(false)}>Cancel</Button>
          <Button color='green' onClick={handleSavePrice}>Save</Button>
        </Modal.Actions>
      </Modal>
    </>
  );
}