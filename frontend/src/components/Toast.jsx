import { useState, useEffect } from 'react';
import './Toast.css';

const Toast = ({ message, type, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Quando o componente monta, ativa a animação de entrada
    setVisible(true);

    // Define um tempo para o toast desaparecer
    const timer = setTimeout(() => {
      setVisible(false);
      // Chama a função onClose após a animação de saída
      setTimeout(onClose, 500); 
    }, 3000); // O toast fica visível por 3 segundos

    // Limpa o timer se o componente for desmontado
    return () => clearTimeout(timer);
  }, [onClose]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 500);
  };

  return (
    <div className={`toast ${type} ${visible ? 'show' : 'hide'}`}>
      <span className="toast-message">{message}</span>
      <button onClick={handleClose} className="toast-close-btn">&times;</button>
    </div>
  );
};

export default Toast;
