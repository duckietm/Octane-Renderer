import { FurnitureBrandedImageVisualization } from './FurnitureBrandedImageVisualization';

/**
 * The branding offsets are applied by FurnitureBrandedImageVisualization, to the image layer only and scaled with the
 * zoom. This class added them a second time, unscaled and to every layer, so the image moved twice the set offset and
 * the frame moved with it.
 */
export class FurnitureBBVisualization extends FurnitureBrandedImageVisualization
{
}
