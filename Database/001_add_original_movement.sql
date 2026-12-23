ALTER TABLE raktarkeszlet.movements
ADD COLUMN OriginalMovementID INT NULL,
ADD UNIQUE KEY uq_original_movement (OriginalMovementID),
ADD CONSTRAINT fk_original_movement
FOREIGN KEY (OriginalMovementID)
REFERENCES raktarkeszlet.movements(TrID)
ON DELETE RESTRICT;