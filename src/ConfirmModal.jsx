import Modal from "./Modal.jsx";

export default function ConfirmModal({ text, onConfirm, onClose }) {
  return (
    <Modal onClose={onClose}>
      <div className="card">
        <h3>{text}</h3>
        <div className="row">
          <button className="danger" onClick={onConfirm}>
            Delete
          </button>
          <button className="ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
