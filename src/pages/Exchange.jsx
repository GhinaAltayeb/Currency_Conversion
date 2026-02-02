import { Alert } from '@mui/material'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import axios from "axios";

import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

import { BsArrowDown, BsArrowUp } from "react-icons/bs";

function Exchange() {
    const timeoutRef = useRef(null);
    const [loading, setLoading] = useState(false)
    const [loading2, setLoading2] = useState(false)
    const [error, setError] = useState("")

    const [formData, setFormData] = useState({
        fromCurrency: 'USD',
        toCurrency: 'EUR',
        fromAmount: '',
        toAmount: '',
        rate: ''
    })

    const currencies = ["SYP", "USD", "EUR", "JOD"]

    // get rate function 
    const handleGetRate = useCallback(async (from, to, amount = formData.fromAmount) => {
        if (!amount || !from || !to) {
            setFormData(prev => ({ ...prev, toAmount: '', rate: '' }))
            return
        }

        setError("")
        setLoading(true)
        try {
            const response = await axios.get(`https://v6.exchangerate-api.com/v6/a48f13b601fd1b7b11e4423c/pair/${from}/${to}`)
            if (response.data.result === "success") {
                console.log('Rate API Response:', response.data.conversion_rate)

                setFormData(prev => ({
                    ...prev,
                    toAmount: Number(response.data.conversion_rate) * Number(amount),
                    rate: response.data.conversion_rate
                }))
            }
        }
        catch (err) {
            console.log(err)
            setError(err.message || "Failed to fetch rate")
            setFormData(prev => ({ ...prev, toAmount: '', rate: '' }))
        }
        finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        const amount = Number(formData.fromAmount);

        if (
            !amount ||
            Number.isNaN(amount) ||
            amount <= 0 ||
            !formData.fromCurrency ||
            !formData.toCurrency
        ) {
            setFormData((prev) => ({ ...prev, toAmount: "", rate: "" }));
            return
        }

        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        timeoutRef.current = setTimeout(() => {
            handleGetRate(formData.fromCurrency, formData.toCurrency, amount)
        }, 1000)

        return () => clearTimeout(timeoutRef.current);
    }, [formData.fromAmount, formData.fromCurrency, formData.toCurrency, handleGetRate])


    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const handleSubmit = () => {

    }

    const swapCurrencies = () => {
        setFormData((prev) => ({
            ...prev,
            fromCurrency: prev.toCurrency,
            toCurrency: prev.fromCurrency,
            toAmount: "",
            rate: "",
        }))
    }

    return (
        <div className='content px-20 py-5'>
            <form
                onSubmit={handleSubmit}
                className="flex flex-col modal-form "
            >
                {error && (
                    <Alert className='mb-10! text-small' key="danger" variant="danger">
                        {error}
                    </Alert>
                )}

                {/* From Section */}
                <div className='mb-5'>
                    <label className="block mb-1 text-normal!">From</label>
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="number"
                            placeholder='amount'
                            required
                            className="w-full border rounded p-2"
                            value={formData.fromAmount}
                            onChange={(e) => handleInputChange('fromAmount', e.target.value)}
                            disabled={loading}
                        />

                        <FormControl sx={{ m: 0, minWidth: 80 }}>
                            <InputLabel id="demo-simple-select-autowidth-label">Currency</InputLabel>
                            <Select
                                className='select'
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={formData.fromCurrency}
                                label="Currency"
                                onChange={(e) => handleInputChange('fromCurrency', e.target.value)}
                            >
                                {currencies.map((currency, i) => (
                                    <MenuItem key={i} value={currency}>{currency}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>
                </div>

                <button
                    className='flex justify-center gap-0'
                    onClick={swapCurrencies}
                    type='button'
                    disabled={loading}
                >
                    <BsArrowDown size={30} className='fill-[#3629B7] dark:fill-[#c9c7e8]' />
                    <BsArrowUp size={30} className='fill-[#FF4267]' />
                </button>

                {/* To Section */}
                <div className='mb-5'>
                    <label className="block mb-1 text-normal!">To</label>
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="text"
                            placeholder='amount'
                            readOnly
                            className="w-full border rounded p-2 bg-gray-50"
                            value={formData.toAmount || ''}
                        />
                        <FormControl sx={{ m: 0, minWidth: 80 }}>
                            <InputLabel id="demo-simple-select-autowidth-label">Currency</InputLabel>
                            <Select
                                className='select'
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={formData.toCurrency}
                                label="Currency"
                                onChange={(e) => handleInputChange('toCurrency', e.target.value)}
                            >
                                {currencies.map((currency, i) => (
                                    <MenuItem key={i} value={currency}>{currency}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                    </div>
                </div>

                {/* Exchange Rate */}
                {formData.rate && (
                    <p className="text-medium! text-grey! mb-5 flex items-center gap-3 font-medium ">
                        <span className='text-text-primary'>Currency Rate:</span>
                        1 {formData.fromCurrency} = {formData.rate} {formData.toCurrency}
                    </p>
                )}

                {loading && (
                    <div className="mb-4 text-medium text-center text-accent-primary">
                        Calculating exchange rate...
                    </div>
                )}

                <button
                    type='submit'
                    disabled={loading2 || !formData.fromAmount || !formData.toAmount}
                    className='rounded-2xl bg-primary text-gray py-2 px-4 self-center'
                >
                    {loading2 ? "Exchanging..." : "Exchange"}
                </button>
            </form>
        </div>
    )
}

export default Exchange