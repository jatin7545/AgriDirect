import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { createRequirement as createRequirementApi } from '../../api';

import {
  PlusCircle,
  Sparkles,
  Info,
  X
} from 'lucide-react';


export const CreateBulkRequirementScreen: React.FC = () => {

  const {
    user,
    addRequirement: addRequirementLocal,
    navigateToBuyer,
    prefilledRequirement,
    clearPrefilledRequirement
  } = useApp();


  const [title, setTitle] = useState('');

  const [cropName, setCropName] = useState('Tomatoes');

  const [variety, setVariety] = useState(
    'Desi Hybrid Grade A'
  );

  const [category, setCategory] = useState<
    'Vegetables'
    | 'Grains'
    | 'Fruits'
    | 'Pulses'
    | 'Spices'
    | 'Oilseeds'
  >('Vegetables');

  const [requiredQuantity, setRequiredQuantity] =
    useState<number>(1000);

  const [unit, setUnit] =
    useState<string>('kg');

  const [targetPricePerKg, setTargetPricePerKg] =
    useState<number>(24);

  const [deliveryLocation, setDeliveryLocation] =
    useState(
      user.deliveryAddress ||
      `${user.city} Central Hub, ${user.state}`
    );

  const [
    expectedDeliveryDate,
    setExpectedDeliveryDate
  ] = useState('2026-10-25');

  const [qualityGrade, setQualityGrade] =
    useState<
      'Grade A'
      | 'Standard'
      | 'Premium'
      | 'Organic'
    >('Grade A');

  const [qualitySpecs, setQualitySpecs] =
    useState(
      'Firm ripeness (85%+), no pest damages, sorted in 20kg plastic crates.'
    );

  const [paymentTerms, setPaymentTerms] =
    useState(
      'Direct bank transfer upon delivery weighment & inspection'
    );

  const [isSubmitting, setIsSubmitting] =
    useState(false);



  // ==============================
  // MARKETPLACE PRE-FILL
  // ==============================

  useEffect(() => {

    if (prefilledRequirement) {

      setCropName(
        prefilledRequirement.cropName
      );

      setCategory(
        prefilledRequirement.category
      );

      setVariety(
        prefilledRequirement.variety
      );

      setTargetPricePerKg(
        prefilledRequirement.targetPricePerKg
      );

      setQualityGrade(
        prefilledRequirement.qualityGrade
      );

      if (
        prefilledRequirement.qualitySpecs
      ) {

        setQualitySpecs(
          prefilledRequirement.qualitySpecs
        );
      }

      setTitle(
        `Bulk ${prefilledRequirement.cropName} Requirement for ${user.businessName || user.fullName
        }`
      );
    }

  }, [
    prefilledRequirement,
    user.businessName,
    user.fullName
  ]);



  // ==============================
  // SAMPLE CROPS
  // ==============================

  const cropSuggestions = [

    {
      name: 'Tomatoes',
      cat: 'Vegetables' as const,
      defaultVariety:
        'Desi Hybrid Grade A',
      price: 24
    },

    {
      name: 'Red Onion',
      cat: 'Vegetables' as const,
      defaultVariety:
        'Nasik Red Medium 50mm',
      price: 28
    },

    {
      name: 'Potato',
      cat: 'Vegetables' as const,
      defaultVariety:
        'Jyoti Table Grade',
      price: 18
    },

    {
      name: 'Wheat',
      cat: 'Grains' as const,
      defaultVariety:
        'Sharbati Gold Sehore',
      price: 36
    },

    {
      name: 'Basmati Paddy',
      cat: 'Grains' as const,
      defaultVariety:
        '1121 Pusa Long Grain',
      price: 42
    },

    {
      name: 'Desi Chana',
      cat: 'Pulses' as const,
      defaultVariety:
        'Brown Chickpeas Bold',
      price: 68
    },

    {
      name: 'Dry Red Chillies',
      cat: 'Spices' as const,
      defaultVariety:
        'S4 Sannam Hot',
      price: 190
    },

    {
      name: 'Soybean',
      cat: 'Oilseeds' as const,
      defaultVariety:
        'Yellow Bold Grain',
      price: 48
    }

  ];



  // ==============================
  // SELECT CROP
  // ==============================

  const handleSelectCrop = (
    crop: typeof cropSuggestions[0]
  ) => {

    setCropName(crop.name);

    setCategory(crop.cat);

    setVariety(
      crop.defaultVariety
    );

    setTargetPricePerKg(
      crop.price
    );


    if (
      !title ||
      cropSuggestions.some(
        (c) => title.includes(c.name)
      )
    ) {

      setTitle(
        `Bulk ${crop.name} Requirement for ${user.businessName ||
        user.fullName
        }`
      );
    }
  };



  // ==============================
  // SUBMIT BULK REQUIREMENT
  // ==============================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    if (isSubmitting) return;


    const userId =
      localStorage.getItem('user_id');


    if (!userId) {

      alert(
        'User ID not found. Please login again.'
      );

      return;
    }


    if (requiredQuantity <= 0) {

      alert(
        'Required quantity must be greater than 0.'
      );

      return;
    }


    if (targetPricePerKg <= 0) {

      alert(
        'Target price must be greater than 0.'
      );

      return;
    }


    const finalTitle =
      title.trim() ||
      `Bulk ${cropName} Requirement (${requiredQuantity} ${unit})`;


    try {

      setIsSubmitting(true);


      // ==========================
      // SEND TO FLASK + MYSQL
      // ==========================

      const response =
        await createRequirementApi({

          buyer_id:
            Number(userId),

          requirement_type:
            'BULK',

          product_name:
            cropName,

          category:
            category,

          required_quantity:
            requiredQuantity,

          unit:
            unit,

          preferred_price_min:
            targetPricePerKg,

          preferred_price_max:
            targetPricePerKg,

          delivery_location:
            deliveryLocation,

          required_date:
            expectedDeliveryDate,

          preferred_harvest_period:
            null,

          farming_type:
            qualityGrade === 'Organic'
              ? 'Organic'
              : 'Any',

          additional_notes:
            `Variety: ${variety}. ` +
            `Quality Grade: ${qualityGrade}. ` +
            `Quality Specifications: ${qualitySpecs}. ` +
            `Payment Terms: ${paymentTerms}.`
        });



      // ==========================
      // KEEP CURRENT FRONTEND
      // WORKING IMMEDIATELY
      // ==========================

      addRequirementLocal({

        title:
          finalTitle,

        cropName:
          cropName,

        variety:
          variety,

        category:
          category,

        requiredQuantity:
          requiredQuantity,

        unit:
          unit,

        targetPricePerKg:
          targetPricePerKg,

        deliveryLocation:
          deliveryLocation,

        expectedDeliveryDate:
          expectedDeliveryDate,

        qualityGrade:
          qualityGrade,

        qualitySpecs:
          qualitySpecs,

        paymentTerms:
          paymentTerms,

        isAdvanceBooking:
          false
      });



      clearPrefilledRequirement();


      alert(
        response.message ||
        'Bulk requirement created successfully'
      );


      navigateToBuyer(
        'my_requirements'
      );


    } catch (error: any) {

      console.error(
        'Bulk requirement error:',
        error
      );

      alert(
        error.message ||
        'Failed to create bulk requirement'
      );

    } finally {

      setIsSubmitting(false);
    }
  };



  // ==============================
  // ESTIMATED VALUE
  // ==============================

  const estimatedTotal =
    requiredQuantity *
    targetPricePerKg;



  return (

    <div className="space-y-6 pb-12">


      {/* ==========================
          HEADER
      ========================== */}

      <div>

        <div className="flex items-center gap-2 mb-1">

          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">

            Bulk Order

          </span>

          <span className="text-xs text-stone-500 font-medium">

            Large Quantity Requirements

          </span>

        </div>


        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2A24] tracking-tight">

          Post Bulk Buyer Requirement

        </h1>


        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">

          Post your required quantity and receive
          full or partial supply offers from farmers.

        </p>

      </div>



      {/* ==========================
          MARKETPLACE PRE-FILL
      ========================== */}

      {prefilledRequirement && (

        <div className="p-4 bg-emerald-50 rounded-3xl border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between gap-3 shadow-xs">

          <div className="flex items-center gap-2.5">

            <Sparkles className="w-5 h-5 text-emerald-700 shrink-0" />

            <div>

              <p className="font-bold">

                Pre-filled from Marketplace:
                {' '}
                {prefilledRequirement.cropName}
                {' '}
                ({prefilledRequirement.variety})

              </p>

              <p className="text-emerald-800 text-[11px] mt-0.5">

                Target price ₹
                {prefilledRequirement.targetPricePerKg}
                /kg.

                Enter your required quantity
                and delivery location below.

              </p>

            </div>

          </div>


          <button
            type="button"
            onClick={
              clearPrefilledRequirement
            }
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-emerald-100 transition-colors"
            title="Clear pre-fill"
          >

            <X className="w-4 h-4" />

          </button>

        </div>
      )}



      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">


        {/* ==========================
            LEFT FORM
        ========================== */}

        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-6 sm:p-8">


          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >


            {/* CROPS */}

            <div>

              <label className="block text-xs font-bold text-stone-700 mb-2">

                Popular Crops
                (Click to Autocomplete):

              </label>


              <div className="flex flex-wrap gap-2">

                {cropSuggestions.map(
                  (c) => (

                    <button

                      key={c.name}

                      type="button"

                      onClick={() =>
                        handleSelectCrop(c)
                      }

                      className={
                        `px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${cropName === c.name
                          ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                          : 'bg-[#FAF8F5] text-stone-700 border-stone-200 hover:bg-[#F2EDE2]'
                        }`
                      }

                    >

                      {c.name}

                    </button>
                  )
                )}

              </div>

            </div>



            {/* TITLE */}

            <div>

              <label className="block text-xs font-bold text-stone-700 mb-1.5">

                Requirement Title

              </label>


              <input

                type="text"

                value={title}

                onChange={(e) =>
                  setTitle(
                    e.target.value
                  )
                }

                placeholder="e.g. 5,000 kg Tomatoes for Wholesale Distribution"

                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

              />

            </div>



            {/* CROP + CATEGORY + VARIETY */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">


              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Crop Name
                  {' '}
                  <span className="text-rose-500">
                    *
                  </span>

                </label>


                <input

                  type="text"

                  value={cropName}

                  onChange={(e) =>
                    setCropName(
                      e.target.value
                    )
                  }

                  required

                  placeholder="e.g. Tomatoes"

                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

                />

              </div>



              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Category

                </label>


                <select

                  value={category}

                  onChange={(e) =>
                    setCategory(
                      e.target.value as any
                    )
                  }

                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"

                >

                  <option value="Vegetables">
                    Vegetables
                  </option>

                  <option value="Grains">
                    Grains
                  </option>

                  <option value="Fruits">
                    Fruits
                  </option>

                  <option value="Pulses">
                    Pulses
                  </option>

                  <option value="Spices">
                    Spices
                  </option>

                  <option value="Oilseeds">
                    Oilseeds
                  </option>

                </select>

              </div>



              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Variety / Cultivar

                </label>


                <input

                  type="text"

                  value={variety}

                  onChange={(e) =>
                    setVariety(
                      e.target.value
                    )
                  }

                  placeholder="e.g. Desi Hybrid Grade A"

                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

                />

              </div>

            </div>



            {/* QUANTITY */}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">


              <div className="sm:col-span-2">

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Required Quantity

                  <span className="text-rose-500">
                    *
                  </span>

                </label>


                <div className="flex gap-2">

                  <input

                    type="number"

                    min={10}

                    step={10}

                    value={
                      requiredQuantity
                    }

                    onChange={(e) =>
                      setRequiredQuantity(
                        Number(
                          e.target.value
                        )
                      )
                    }

                    required

                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

                  />


                  <select

                    value={unit}

                    onChange={(e) =>
                      setUnit(
                        e.target.value
                      )
                    }

                    className="w-24 shrink-0 px-2 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-semibold focus:outline-none bg-[#FAF8F5]"

                  >

                    <option value="kg">
                      kg
                    </option>

                    <option value="quintal">
                      quintal
                    </option>

                    <option value="MT">
                      MT
                    </option>

                  </select>

                </div>

              </div>



              {/* PRICE */}

              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5 whitespace-nowrap">

                  Target Price (₹/kg)

                  <span className="text-rose-500">
                    *
                  </span>

                </label>


                <div className="relative">

                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">

                    ₹

                  </span>


                  <input

                    type="number"

                    min={1}

                    step={0.5}

                    value={
                      targetPricePerKg
                    }

                    onChange={(e) =>
                      setTargetPricePerKg(
                        Number(
                          e.target.value
                        )
                      )
                    }

                    required

                    className="w-full pl-7 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

                  />

                </div>

              </div>



              {/* QUALITY */}

              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Quality Grade

                </label>


                <select

                  value={qualityGrade}

                  onChange={(e) =>
                    setQualityGrade(
                      e.target.value as any
                    )
                  }

                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none bg-[#FAF8F5]"

                >

                  <option value="Grade A">
                    Grade A
                  </option>

                  <option value="Premium">
                    Premium
                  </option>

                  <option value="Standard">
                    Standard
                  </option>

                  <option value="Organic">
                    Organic
                  </option>

                </select>

              </div>

            </div>



            {/* DELIVERY */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">


              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Delivery Location

                  <span className="text-rose-500">
                    *
                  </span>

                </label>


                <input

                  type="text"

                  value={
                    deliveryLocation
                  }

                  onChange={(e) =>
                    setDeliveryLocation(
                      e.target.value
                    )
                  }

                  required

                  placeholder="e.g. Navi Mumbai, Maharashtra"

                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

                />

              </div>



              <div>

                <label className="block text-xs font-bold text-stone-700 mb-1.5">

                  Required Date

                  <span className="text-rose-500">
                    *
                  </span>

                </label>


                <input

                  type="date"

                  value={
                    expectedDeliveryDate
                  }

                  onChange={(e) =>
                    setExpectedDeliveryDate(
                      e.target.value
                    )
                  }

                  required

                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

                />

              </div>

            </div>



            {/* QUALITY SPECS */}

            <div>

              <label className="block text-xs font-bold text-stone-700 mb-1.5">

                Quality Specifications &
                Packaging Instructions

              </label>


              <textarea

                rows={2}

                value={qualitySpecs}

                onChange={(e) =>
                  setQualitySpecs(
                    e.target.value
                  )
                }

                placeholder="Mention quality, size and packaging requirements"

                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

              />

            </div>



            {/* PAYMENT */}

            <div>

              <label className="block text-xs font-bold text-stone-700 mb-1.5">

                Payment Terms

              </label>


              <input

                type="text"

                value={paymentTerms}

                onChange={(e) =>
                  setPaymentTerms(
                    e.target.value
                  )
                }

                placeholder="e.g. Payment after delivery"

                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 focus:border-[#1B4D3E] bg-[#FAF8F5]"

              />

            </div>



            {/* SUBMIT */}

            <div className="pt-2">

              <button

                type="submit"

                disabled={isSubmitting}

                className="w-full py-3.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153E32] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"

              >

                <PlusCircle className="w-4 h-4" />


                <span>

                  {isSubmitting
                    ? 'Posting Requirement...'
                    : 'Post Bulk Requirement'}

                </span>

              </button>

            </div>

          </form>

        </div>



        {/* ==========================
            RIGHT PREVIEW
        ========================== */}

        <div className="space-y-5">

          <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs p-6 space-y-4">


            <div className="flex items-center justify-between pb-3 border-b border-stone-100">

              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">

                Requirement Summary

              </span>


              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">

                Live Preview

              </span>

            </div>



            <div>

              <h3 className="font-extrabold text-lg text-[#1C2A24] leading-snug">

                {cropName ||
                  'Selected Crop'}

              </h3>


              <p className="text-xs text-stone-500 mt-0.5">

                {variety ||
                  'Standard Variety'}
                {' • '}
                {category}

              </p>

            </div>



            {/* QUANTITIES */}

            <div className="p-3.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DC] space-y-2.5">


              <div className="flex items-center justify-between text-xs">

                <span className="text-stone-600 font-medium">

                  Required Quantity:

                </span>


                <span className="font-extrabold text-stone-900">

                  {requiredQuantity.toLocaleString()}
                  {' '}
                  {unit}

                </span>

              </div>



              <div className="flex items-center justify-between text-xs">

                <span className="text-stone-600 font-medium">

                  Booked Quantity:

                </span>

                <span className="font-bold text-emerald-700">

                  0 {unit}

                </span>

              </div>



              <div className="flex items-center justify-between text-xs">

                <span className="text-stone-600 font-medium">

                  Remaining Quantity:

                </span>

                <span className="font-bold text-amber-800">

                  {requiredQuantity.toLocaleString()}
                  {' '}
                  {unit}

                </span>

              </div>



              <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">

                <div className="bg-[#1B4D3E] h-full w-0" />

              </div>

            </div>



            {/* VALUE */}

            <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200">

              <span className="text-[11px] text-emerald-900 font-medium block">

                Estimated Requirement Value

              </span>


              <div className="flex items-baseline justify-between mt-0.5">

                <span className="text-2xl font-black text-[#1B4D3E]">

                  ₹
                  {estimatedTotal.toLocaleString()}

                </span>


                <span className="text-xs font-bold text-emerald-800">

                  @ ₹
                  {targetPricePerKg}
                  /kg

                </span>

              </div>

            </div>



            {/* PARTIAL OFFER INFO */}

            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-2">

              <div className="flex items-center gap-1.5 font-bold text-stone-800">

                <Info className="w-3.5 h-3.5 text-emerald-700" />

                <span>

                  How Farmers Fulfill This:

                </span>

              </div>


              <p className="text-[11px] leading-relaxed text-stone-500">

                A farmer does not need to supply
                the entire
                {' '}
                {requiredQuantity}
                {' '}
                {unit}.

                Farmers can submit partial
                quantity offers.

              </p>


              <p className="text-[11px] leading-relaxed text-stone-500">

                You can accept offers from
                multiple farmers until the
                remaining quantity reaches zero.

              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
